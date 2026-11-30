import { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getLocationsHierarchy } from "@/app/actions/locations";
import { LocationsManager } from "@/components/admin/locations-manager";

export const metadata: Metadata = {
  title: "Location Management | Admin Dashboard",
  description: "Manage cities, societies, sectors, phases, blocks, and auto-subsectors.",
};

export const dynamic = "force-dynamic";

export default async function AdminLocationsPage() {
  await requireAdmin();
  const cities = await getLocationsHierarchy();

  return (
    <div className="max-w-7xl mx-auto py-2">
      <LocationsManager initialCities={cities as any} />
    </div>
  );
}
