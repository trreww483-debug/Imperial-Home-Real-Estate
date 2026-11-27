import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { InventoryTable } from "@/components/staff/inventory-table";

export const dynamic = "force-dynamic";

export default async function StaffInventoryPage() {
  const session = await requireAuth();
  const currentUserId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  // Fetch ALL inventory records across ALL staff members
  const rawInventoryItems = await prisma.staffInventory.findMany({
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

  // DATA PRIVACY: Mask contact numbers of other staff members
  const inventoryItems = rawInventoryItems.map((item) => {
    const isOwner = item.createdById === currentUserId;
    if (!isAdmin && !isOwner) {
      return {
        ...item,
        contact: null, // Scrubbed from client payload for privacy
        isContactHidden: true,
      };
    }
    return {
      ...item,
      isContactHidden: false,
    };
  });

  return (
    <div className="space-y-6">
      <InventoryTable
        initialData={inventoryItems as any}
        currentUserId={currentUserId}
        isAdmin={isAdmin}
      />
    </div>
  );
}
