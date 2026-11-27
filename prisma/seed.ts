import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...\n");

  // ─── Cleanup (order matters due to FK constraints) ───────────
  await prisma.inventoryItem.deleteMany();
  await prisma.client.deleteMany();
  await prisma.property.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Cleared existing data");

  // ─── Hash passwords ──────────────────────────────────────────
  const SALT_ROUNDS = 12;
  const adminPassword = await bcrypt.hash("Admin@123!", SALT_ROUNDS);
  const staffPassword = await bcrypt.hash("Staff@123!", SALT_ROUNDS);

  // ─── Create Admin ────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@imperialhome.com",
      password: adminPassword,
      role: Role.ADMIN,
      phone: "+92-300-0000001",
      isActive: true,
    },
  });
  console.log(`✅ Created ADMIN: ${admin.email}`);

  // ─── Create Staff 1 ─────────────────────────────────────────
  const staff1 = await prisma.user.create({
    data: {
      name: "Sarah Khan",
      email: "staff1@imperialhome.com",
      password: staffPassword,
      role: Role.STAFF,
      phone: "+92-300-0000002",
      isActive: true,
    },
  });
  console.log(`✅ Created STAFF: ${staff1.email}`);

  // ─── Create Staff 2 ─────────────────────────────────────────
  const staff2 = await prisma.user.create({
    data: {
      name: "Ahmed Raza",
      email: "staff2@imperialhome.com",
      password: staffPassword,
      role: Role.STAFF,
      phone: "+92-300-0000003",
      isActive: true,
    },
  });
  console.log(`✅ Created STAFF: ${staff2.email}`);

  // ─── Seed Sample Properties ──────────────────────────────────
  const property1 = await prisma.property.create({
    data: {
      title: "Executive 1 Kanal Modern Villa — Sector F-7",
      description:
        "An architecturally designed 1 Kanal executive villa in Sector F-7, Islamabad. Features designer Italian kitchen, imported marble flooring, landscaped lawn, backup generator, and prime location close to Safa Gold Mall.",
      price: 185000000,
      type: "SALE",
      category: "HOUSE",
      address: "Street 14, Sector F-7/2, Islamabad",
      city: "Islamabad",
      sector: "F-7",
      bedrooms: 5,
      bathrooms: 6,
      area: 20,
      areaUnit: "KANAL",
      status: "AVAILABLE",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
      ],
      createdById: staff1.id,
      assignedToId: staff1.id,
    },
  });

  const property2 = await prisma.property.create({
    data: {
      title: "Commercial Office Floor — Sector F-8",
      description:
        "Prime commercial corporate floor located in Sector F-8 Markaz / Jinnah Avenue, Islamabad. Ideal for multinational corporate offices, IT companies, and embassies. Ample reserved basement parking and 24/7 security.",
      price: 95000000,
      type: "SALE",
      category: "COMMERCIAL",
      address: "Executive Center, Sector F-8 Markaz, Islamabad",
      city: "Islamabad",
      sector: "F-8",
      area: 3200,
      areaUnit: "SQFT",
      status: "AVAILABLE",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
      ],
      createdById: staff2.id,
      assignedToId: staff2.id,
    },
  });

  const property3 = await prisma.property.create({
    data: {
      title: "Luxury 3-Bed Penthouse for Rent — Sector F-11",
      description:
        "Breathtaking 3-bedroom luxury penthouse overlooking the Margalla Hills in Sector F-11, Islamabad. Fully furnished with high-end appliances, expansive private terrace, modern ensuite baths, and 24/7 security.",
      price: 250000,
      type: "RENT",
      category: "APARTMENT",
      address: "Margalla Views, Sector F-11/1, Islamabad",
      city: "Islamabad",
      sector: "F-11",
      bedrooms: 3,
      bathrooms: 4,
      area: 2800,
      areaUnit: "SQFT",
      status: "AVAILABLE",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
      ],
      createdById: staff1.id,
      assignedToId: staff1.id,
    },
  });

  console.log(`✅ Created ${3} sample properties`);

  // ─── Seed Sample Inventory (for apartment project) ──────────
  await prisma.inventoryItem.createMany({
    data: [
      {
        propertyId: property3.id,
        unitNumber: "4A",
        floor: 4,
        area: 950,
        price: 65000,
        status: "AVAILABLE",
        quantity: 1,
      },
      {
        propertyId: property3.id,
        unitNumber: "4B",
        floor: 4,
        area: 950,
        price: 67000,
        status: "RESERVED",
        quantity: 1,
      },
    ],
  });
  console.log(`✅ Created inventory units for apartment property`);

  // ─── Seed Sample Clients ─────────────────────────────────────
  await prisma.client.createMany({
    data: [
      {
        name: "Bilal Mahmood",
        phone: "+92-321-1234567",
        email: "bilal@example.com",
        message: "Interested in the DHA house. When can we schedule a visit?",
        source: "WEBSITE",
        status: "NEW",
        propertyId: property1.id,
        assignedStaffId: staff1.id,
      },
      {
        name: "Fatima Zahra",
        phone: "+92-333-9876543",
        email: "fatima@example.com",
        message: "Looking for a 2-bed apartment, what is your best price?",
        source: "PHONE",
        status: "CONTACTED",
        propertyId: property3.id,
        assignedStaffId: staff2.id,
        notes: "Called back on 3rd Aug. Sending property brochure via WhatsApp.",
      },
      {
        name: "Usman Tariq",
        phone: "+92-311-5554433",
        source: "REFERRAL",
        status: "NEGOTIATING",
        propertyId: property2.id,
        assignedStaffId: staff2.id,
        notes: "Referred by existing client. Serious buyer. Negotiating price.",
      },
    ],
  });
  console.log(`✅ Created 3 sample clients/leads`);

  // ─── Summary ─────────────────────────────────────────────────
  console.log("\n🎉 Seed completed successfully!\n");
  console.log("─────────────────────────────────────────");
  console.log("  Login Credentials:");
  console.log("  ADMIN  → admin@imperialhome.com  / Admin@123!");
  console.log("  STAFF  → staff1@imperialhome.com / Staff@123!");
  console.log("  STAFF  → staff2@imperialhome.com / Staff@123!");
  console.log("─────────────────────────────────────────\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
