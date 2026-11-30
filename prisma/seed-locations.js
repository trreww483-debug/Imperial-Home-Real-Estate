const { PrismaClient, SocietyType } = require("@prisma/client");
const prisma = new PrismaClient();

function generateSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  console.log("Seeding master locations for Islamabad & Rawalpindi...");

  const masterData = [
    {
      city: "Islamabad",
      societies: [
        {
          name: "CDA Sectors",
          type: "SECTOR",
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
          type: "PHASE",
          items: [
            "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6 (DHA Valley)"
          ],
        },
        {
          name: "Bahria Town Islamabad",
          type: "PHASE",
          items: [
            "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6", "Phase 7", "Phase 8", "Bahria Enclave"
          ],
        },
        {
          name: "Gulberg Greens",
          type: "BLOCK",
          items: [
            "Executive Block", "Block A", "Block B", "Block C", "Block D", "Block E", "Business Square"
          ],
        },
        {
          name: "Park View City",
          type: "BLOCK",
          items: [
            "Block A", "Block B", "Block C", "Block D", "Overseas Block", "Golf Estate", "Commercial Downtown"
          ],
        },
        {
          name: "B-17 Multi Gardens",
          type: "BLOCK",
          items: [
            "Block A", "Block B", "Block C", "Block D", "Block E", "Block F", "Block G"
          ],
        },
        {
          name: "New Blue Area",
          type: "BLOCK",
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
          type: "PHASE",
          items: [
            "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6", "Phase 7", "Phase 8"
          ],
        },
        {
          name: "DHA Rawalpindi",
          type: "PHASE",
          items: [
            "Phase 1", "Phase 2", "Phase 3"
          ],
        },
        {
          name: "Satellite Town",
          type: "BLOCK",
          items: [
            "Block A", "Block B", "Block C", "Block D", "Block E", "Block F"
          ],
        },
        {
          name: "Westridge",
          type: "BLOCK",
          items: [
            "Westridge 1", "Westridge 2", "Westridge 3"
          ],
        },
        {
          name: "Chaklala Scheme 3",
          type: "BLOCK",
          items: [
            "Block A", "Block B", "Block C", "Commercial Area"
          ],
        },
        {
          name: "Top City-1",
          type: "BLOCK",
          items: [
            "Block A", "Block B", "Block C", "Block D", "Block E", "Block F"
          ],
        },
        {
          name: "Saddar",
          type: "SECTOR",
          items: [
            "Bank Road", "Haider Road", "Kashmir Road", "Mall Road"
          ],
        },
      ],
    },
  ];

  let cityCount = 0;
  let societyCount = 0;
  let itemCount = 0;
  let subsectorCount = 0;

  for (const c of masterData) {
    const city = await prisma.city.upsert({
      where: { name: c.city },
      update: {},
      create: {
        name: c.city,
        slug: generateSlug(c.city),
      },
    });
    cityCount++;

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
      societyCount++;

      for (const itemName of s.items) {
        const subsectors =
          s.type === "SECTOR"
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
        itemCount++;
        subsectorCount += subsectors.length;
      }
    }
  }

  console.log(`Seeding complete!`);
  console.log(`- Cities: ${cityCount}`);
  console.log(`- Societies: ${societyCount}`);
  console.log(`- Items (Sectors/Phases/Blocks): ${itemCount}`);
  console.log(`- Auto-generated Subsectors: ${subsectorCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
