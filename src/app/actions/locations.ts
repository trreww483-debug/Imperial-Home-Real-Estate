"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { SocietyType } from "@prisma/client";

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Check admin permissions for mutating location master records */
async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: Only administrators can manage locations");
  }
  return session.user;
}

// ── GET QUERIES ─────────────────────────────────────────────────────────────

export async function getCities() {
  return prisma.city.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { societies: true },
      },
    },
  });
}

export async function getLocationsHierarchy(cityIdOrName?: string) {
  const where: any = {};
  if (cityIdOrName) {
    where.OR = [{ id: cityIdOrName }, { name: { equals: cityIdOrName, mode: "insensitive" } }];
  }

  return prisma.city.findMany({
    where,
    orderBy: { name: "asc" },
    include: {
      societies: {
        orderBy: { name: "asc" },
        include: {
          items: {
            orderBy: { name: "asc" },
          },
        },
      },
    },
  });
}

// ── CITY CRUD ───────────────────────────────────────────────────────────────

export async function createCity(name: string) {
  try {
    await requireAdmin();
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "City name is required" };

    const slug = generateSlug(trimmed);
    const existing = await prisma.city.findFirst({
      where: { OR: [{ name: { equals: trimmed, mode: "insensitive" } }, { slug }] },
    });
    if (existing) {
      return { success: false, error: `City "${trimmed}" already exists.` };
    }

    const city = await prisma.city.create({
      data: { name: trimmed, slug },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, city };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create city" };
  }
}

export async function updateCity(id: string, name: string) {
  try {
    await requireAdmin();
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "City name is required" };

    const city = await prisma.city.update({
      where: { id },
      data: { name: trimmed, slug: generateSlug(trimmed) },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, city };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update city" };
  }
}

export async function deleteCity(id: string) {
  try {
    await requireAdmin();
    await prisma.city.delete({ where: { id } });
    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete city" };
  }
}

// ── SOCIETY CRUD ────────────────────────────────────────────────────────────

export async function createSociety(data: { cityId: string; name: string; type: SocietyType }) {
  try {
    await requireAdmin();
    const trimmed = data.name.trim();
    if (!trimmed) return { success: false, error: "Society name is required" };
    if (!data.cityId) return { success: false, error: "City ID is required" };

    const existing = await prisma.society.findFirst({
      where: { cityId: data.cityId, name: { equals: trimmed, mode: "insensitive" } },
    });
    if (existing) {
      return { success: false, error: `Society "${trimmed}" already exists in this city.` };
    }

    const society = await prisma.society.create({
      data: {
        cityId: data.cityId,
        name: trimmed,
        slug: generateSlug(trimmed),
        type: data.type,
      },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, society };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create society" };
  }
}

export async function updateSociety(data: { id: string; name: string; type: SocietyType }) {
  try {
    await requireAdmin();
    const trimmed = data.name.trim();
    if (!trimmed) return { success: false, error: "Society name is required" };

    const society = await prisma.society.update({
      where: { id: data.id },
      data: {
        name: trimmed,
        slug: generateSlug(trimmed),
        type: data.type,
      },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, society };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update society" };
  }
}

export async function deleteSociety(id: string) {
  try {
    await requireAdmin();
    await prisma.society.delete({ where: { id } });
    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete society" };
  }
}

// ── SOCIETY ITEM (PHASE/SECTOR/BLOCK) CRUD & AUTO-SUBSECTORS ─────────────────

/**
 * Creates a SocietyItem (e.g. "F-7", "Phase 2", "Block A").
 * AUTO-SUBSECTORS LOGIC:
 * If the parent society is of type "SECTOR" and no subsectors were provided,
 * automatically generate 4 subsectors: `${name}/1`, `${name}/2`, `${name}/3`, `${name}/4`.
 */
export async function createSocietyItem(data: {
  societyId: string;
  name: string;
  subsectors?: string[];
}) {
  try {
    await requireAdmin();
    const trimmed = data.name.trim();
    if (!trimmed) return { success: false, error: "Item name is required" };
    if (!data.societyId) return { success: false, error: "Society ID is required" };

    const society = await prisma.society.findUnique({
      where: { id: data.societyId },
    });
    if (!society) {
      return { success: false, error: "Parent society not found." };
    }

    const existing = await prisma.societyItem.findFirst({
      where: { societyId: data.societyId, name: { equals: trimmed, mode: "insensitive" } },
    });
    if (existing) {
      return { success: false, error: `"${trimmed}" already exists under ${society.name}.` };
    }

    let finalSubsectors = data.subsectors || [];

    // AUTO-SUBSECTOR GENERATION for SECTOR type
    if (society.type === SocietyType.SECTOR && finalSubsectors.length === 0) {
      // Auto-generate 4 subsectors (e.g. F-7/1, F-7/2, F-7/3, F-7/4)
      finalSubsectors = [
        `${trimmed}/1`,
        `${trimmed}/2`,
        `${trimmed}/3`,
        `${trimmed}/4`,
      ];
    }

    const item = await prisma.societyItem.create({
      data: {
        societyId: data.societyId,
        name: trimmed,
        subsectors: finalSubsectors,
      },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, item };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create location item" };
  }
}

export async function updateSocietyItem(data: {
  id: string;
  name: string;
  subsectors?: string[];
}) {
  try {
    await requireAdmin();
    const trimmed = data.name.trim();
    if (!trimmed) return { success: false, error: "Item name is required" };

    const updateData: any = { name: trimmed };
    if (data.subsectors) {
      updateData.subsectors = data.subsectors.map((s) => s.trim()).filter(Boolean);
    }

    const item = await prisma.societyItem.update({
      where: { id: data.id },
      data: updateData,
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, item };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update item" };
  }
}

export async function deleteSocietyItem(id: string) {
  try {
    await requireAdmin();
    await prisma.societyItem.delete({ where: { id } });
    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete item" };
  }
}

export async function addSubsector(itemId: string, subsectorName: string) {
  try {
    await requireAdmin();
    const cleanSub = subsectorName.trim();
    if (!cleanSub) return { success: false, error: "Subsector name is required" };

    const item = await prisma.societyItem.findUnique({ where: { id: itemId } });
    if (!item) return { success: false, error: "Item not found" };

    if (item.subsectors.includes(cleanSub)) {
      return { success: false, error: `Subsector "${cleanSub}" already exists.` };
    }

    const updated = await prisma.societyItem.update({
      where: { id: itemId },
      data: {
        subsectors: [...item.subsectors, cleanSub],
      },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, item: updated };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to add subsector" };
  }
}

export async function removeSubsector(itemId: string, subsectorName: string) {
  try {
    await requireAdmin();
    const item = await prisma.societyItem.findUnique({ where: { id: itemId } });
    if (!item) return { success: false, error: "Item not found" };

    const updated = await prisma.societyItem.update({
      where: { id: itemId },
      data: {
        subsectors: item.subsectors.filter((s) => s !== subsectorName),
      },
    });

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return { success: true, item: updated };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to remove subsector" };
  }
}

// ── DEFAULT MASTER SEEDER (ISLAMABAD & RAWALPINDI) ──────────────────────────

export async function seedMasterLocations() {
  try {
    await requireAdmin();

    const masterData = [
      {
        city: "Islamabad",
        societies: [
          {
            name: "CDA Sectors",
            type: SocietyType.SECTOR,
            items: [
              "E-7", "F-6", "F-7", "F-8", "F-10", "F-11",
              "G-6", "G-7", "G-8", "G-9", "G-10", "G-11", "G-13", "G-14", "G-15",
              "H-8", "H-9", "H-11", "H-13",
              "I-8", "I-9", "I-10", "I-11", "I-12", "I-14",
              "D-12", "B-17"
            ],
          },
          {
            name: "DHA Islamabad",
            type: SocietyType.PHASE,
            items: [
              "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6 (DHA Valley)"
            ],
          },
          {
            name: "Bahria Town Islamabad",
            type: SocietyType.PHASE,
            items: [
              "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6", "Phase 7", "Phase 8", "Bahria Enclave"
            ],
          },
          {
            name: "Gulberg Greens",
            type: SocietyType.BLOCK,
            items: [
              "Executive Block", "Block A", "Block B", "Block C", "Block D", "Block E", "Business Square"
            ],
          },
          {
            name: "Park View City",
            type: SocietyType.BLOCK,
            items: [
              "Block A", "Block B", "Block C", "Block D", "Overseas Block", "Golf Estate", "Commercial Downtown"
            ],
          },
          {
            name: "B-17 Multi Gardens",
            type: SocietyType.BLOCK,
            items: [
              "Block A", "Block B", "Block C", "Block D", "Block E", "Block F", "Block G"
            ],
          },
          {
            name: "New Blue Area",
            type: SocietyType.BLOCK,
            items: [
              "Jinnah Avenue", "Ibn-e-Sina Road", "Commercial Zone"
            ],
          },
        ],
      },
      {
        city: "Rawalpindi",
        societies: [
          {
            name: "Bahria Town Rawalpindi",
            type: SocietyType.PHASE,
            items: [
              "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6", "Phase 7", "Phase 8"
            ],
          },
          {
            name: "DHA Rawalpindi",
            type: SocietyType.PHASE,
            items: [
              "Phase 1", "Phase 2", "Phase 3"
            ],
          },
          {
            name: "Satellite Town",
            type: SocietyType.BLOCK,
            items: [
              "Block A", "Block B", "Block C", "Block D", "Block E", "Block F"
            ],
          },
          {
            name: "Westridge",
            type: SocietyType.BLOCK,
            items: [
              "Westridge 1", "Westridge 2", "Westridge 3"
            ],
          },
          {
            name: "Chaklala Scheme 3",
            type: SocietyType.BLOCK,
            items: [
              "Block A", "Block B", "Block C", "Commercial Area"
            ],
          },
          {
            name: "Top City-1",
            type: SocietyType.BLOCK,
            items: [
              "Block A", "Block B", "Block C", "Block D", "Block E", "Block F"
            ],
          },
          {
            name: "Saddar",
            type: SocietyType.SECTOR,
            items: [
              "Bank Road", "Haider Road", "Kashmir Road", "Mall Road"
            ],
          },
        ],
      },
    ];

    let totalCities = 0;
    let totalSocieties = 0;
    let totalItems = 0;

    for (const c of masterData) {
      const city = await prisma.city.upsert({
        where: { name: c.city },
        update: {},
        create: {
          name: c.city,
          slug: generateSlug(c.city),
        },
      });
      totalCities++;

      for (const s of c.societies) {
        const society = await prisma.society.upsert({
          where: {
            name_cityId: {
              name: s.name,
              cityId: city.id,
            },
          },
          update: { type: s.type },
          create: {
            name: s.name,
            slug: generateSlug(s.name),
            type: s.type,
            cityId: city.id,
          },
        });
        totalSocieties++;

        for (const itemName of s.items) {
          // If SECTOR, generate /1, /2, /3, /4
          const subsectors =
            s.type === SocietyType.SECTOR
              ? [`${itemName}/1`, `${itemName}/2`, `${itemName}/3`, `${itemName}/4`]
              : [];

          await prisma.societyItem.upsert({
            where: {
              name_societyId: {
                name: itemName,
                societyId: society.id,
              },
            },
            update: {
              subsectors: subsectors.length > 0 ? subsectors : undefined,
            },
            create: {
              name: itemName,
              societyId: society.id,
              subsectors,
            },
          });
          totalItems++;
        }
      }
    }

    revalidatePath("/admin/locations");
    revalidatePath("/properties");
    return {
      success: true,
      message: `Master locations seeded successfully: ${totalCities} cities, ${totalSocieties} societies, and ${totalItems} items.`,
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to seed master locations" };
  }
}
