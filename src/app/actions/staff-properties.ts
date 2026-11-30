"use server";

import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  PropertyCategory,
  PropertyListingType,
  PropertyStatus,
  PropertyLabel,
} from "@prisma/client";
import { z } from "zod";

// Helper to get the authenticated session user
async function getAuthUser() {
  const session = await requireAuth();
  return {
    userId: session.user.id,
    role: session.user.role,
  };
}

const intOrNull = z.string().nullable().optional().transform(v => v ? parseInt(v) : null);
const numberOrNull = z.string().nullable().optional().transform(v => v ? parseFloat(v) : null);

const propertySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().nullable().optional(),
  price: z.coerce.number().positive("Price must be a positive number"),
  type: z.nativeEnum(PropertyListingType),
  category: z.nativeEnum(PropertyCategory),
  address: z.string().nullable().optional(),
  city: z.string().default("Islamabad"),
  sector: z.string().nullable().optional(),
  subsector: z.string().nullable().optional(),
  bedrooms: intOrNull,
  bathrooms: intOrNull,
  area: numberOrNull,
  areaUnit: z.enum([
    "MARLA", "KANAL", "SQFT", "SQYD",
    "Marla", "Kanal", "Sqft", "Sqyd",
    "Square Yard", "Square Yards", "Sq. Yd.", "Sq. Yd"
  ]).default("MARLA"),
  society: z.string().nullable().optional(),
  phase: z.string().nullable().optional(),
  label: z.nativeEnum(PropertyLabel).default("NONE"),
  images: z.string().transform((val) => {
    try {
      return JSON.parse(val || "[]");
    } catch {
      return [];
    }
  }).pipe(z.array(z.string()).max(20, "Maximum 20 images allowed")),
});

const updatePropertySchema = propertySchema.extend({
  id: z.string().min(1, "ID is required"),
  status: z.nativeEnum(PropertyStatus),
});

export async function createProperty(data: FormData) {
  try {
    const { userId } = await getAuthUser();
    const parsedData = propertySchema.parse(Object.fromEntries(data));

    const finalAddress =
      parsedData.address ||
      [parsedData.subsector, parsedData.sector ? `Sector ${parsedData.sector}` : null, parsedData.phase, parsedData.society, parsedData.city || "Islamabad"].filter(Boolean).join(", ") ||
      "Location on Request";

    const assignedToInput = (data.get("assignedToId") as string) || "";
    const assignedToId = assignedToInput.trim() || userId;

    await prisma.property.create({
      data: {
        ...parsedData,
        address: finalAddress,
        createdById: userId,     // Set to creator
        assignedToId: assignedToId, // Assign to selected staff or creator
        status: "AVAILABLE",
      },
    });

    revalidatePath("/admin/properties");
    revalidatePath("/staff/properties");
    revalidatePath("/properties");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message || "Failed to create property." };
  }
}

export async function updateProperty(data: FormData) {
  try {
    const { userId, role } = await getAuthUser();
    const parsedData = updatePropertySchema.parse(Object.fromEntries(data));

    // Admin can update any property; staff can only update their own
    const existing = await prisma.property.findFirst({
      where: role === "ADMIN"
        ? { id: parsedData.id }
        : {
            id: parsedData.id,
            OR: [{ createdById: userId }, { assignedToId: userId }],
          },
    });
    if (!existing) {
      return { success: false, error: "Property not found or access denied." };
    }

    const { id, ...updateFields } = parsedData;

    const finalAddress =
      updateFields.address ||
      [updateFields.subsector, updateFields.sector ? `Sector ${updateFields.sector}` : null, updateFields.phase, updateFields.society, updateFields.city || "Islamabad"].filter(Boolean).join(", ") ||
      existing.address ||
      "Location on Request";

    const assignedToInput = data.get("assignedToId") as string | null;

    await prisma.property.update({
      where: { id },
      data: {
        ...updateFields,
        address: finalAddress,
        ...(assignedToInput !== null ? { assignedToId: assignedToInput.trim() || existing.assignedToId || userId } : {}),
      },
    });

    revalidatePath("/admin/properties");
    revalidatePath("/staff/properties");
    revalidatePath("/properties");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message || "Failed to update property." };
  }
}

export async function deleteProperty(data: FormData) {
  try {
    const { userId, role } = await getAuthUser();
    const id = data.get("id") as string;

    const existing = await prisma.property.findFirst({
      where: role === "ADMIN"
        ? { id }
        : {
            id,
            OR: [{ createdById: userId }, { assignedToId: userId }],
          },
    });
    if (!existing) {
      return { success: false, error: "Property not found or access denied." };
    }

    await prisma.property.delete({ where: { id } });

    revalidatePath("/admin/properties");
    revalidatePath("/staff/properties");
    revalidatePath("/properties");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message || "Failed to delete property." };
  }
}

export async function togglePropertyActiveStatus(id: string, isActive: boolean) {
  try {
    const { userId, role } = await getAuthUser();

    const existing = await prisma.property.findFirst({
      where: role === "ADMIN"
        ? { id }
        : {
            id,
            OR: [{ createdById: userId }, { assignedToId: userId }],
          },
    });
    if (!existing) {
      return { success: false, error: "Property not found or access denied." };
    }

    await prisma.property.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath("/admin/properties");
    revalidatePath("/staff/properties");
    revalidatePath("/properties");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message || "Failed to update property visibility." };
  }
}
