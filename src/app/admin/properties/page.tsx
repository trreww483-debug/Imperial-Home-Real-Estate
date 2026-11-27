import prisma from "@/lib/prisma";
import { PropertyTable } from "@/components/admin/property-table";

export default async function AdminPropertiesPage() {

  // Fetch all properties
  const properties = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      city: true,
      society: true,
      phase: true,
      sector: true,
      category: true,
      type: true,
      address: true,
      bedrooms: true,
      bathrooms: true,
      area: true,
      areaUnit: true,
      status: true,
      isActive: true,
      label: true,
      images: true,
      assignedTo: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });

  // Fetch all staff members to allow reassignment
  const staff = await prisma.user.findMany({
    where: { role: "STAFF", isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PropertyTable properties={properties} staffList={staff} />
    </div>
  );
}
