import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { InventoryTable } from "@/components/staff/inventory-table";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await requireAuth();
  const currentUserId = session.user.id;

  // Admin access: fetch ALL inventory records across ALL staff members
  const allInventoryItems = await prisma.staffInventory.findMany({
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <InventoryTable
        initialData={allInventoryItems as any}
        canAdd={true}
        currentUserId={currentUserId}
        isAdmin={true}
        subtitle="Global Master Inventory Sheet — Create, view, edit, or publish inventory listings across all staff members."
      />
    </div>
  );
}
