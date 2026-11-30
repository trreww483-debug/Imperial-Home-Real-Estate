"use client";

import { useState } from "react";
import {
  MapPin,
  Building2,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Compass,
  FolderPlus,
  Tag,
} from "lucide-react";
import {
  createCity,
  deleteCity,
  createSociety,
  deleteSociety,
  createSocietyItem,
  deleteSocietyItem,
  addSubsector,
  removeSubsector,
  seedMasterLocations,
} from "@/app/actions/locations";

export type SocietyType = "PHASE" | "SECTOR" | "BLOCK";

export interface SocietyItemData {
  id: string;
  name: string;
  subsectors: string[];
}

export interface SocietyData {
  id: string;
  name: string;
  slug?: string | null;
  type: SocietyType;
  items: SocietyItemData[];
}

export interface CityData {
  id: string;
  name: string;
  slug?: string | null;
  societies: SocietyData[];
}

interface LocationsManagerProps {
  initialCities: CityData[];
}

export function LocationsManager({ initialCities }: LocationsManagerProps) {
  const [cities, setCities] = useState<CityData[]>(initialCities);
  const [selectedCityId, setSelectedCityId] = useState<string>(
    initialCities[0]?.id || ""
  );

  // Expanded items for subsectors management
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  // Input states
  const [newCityName, setNewCityName] = useState("");
  const [showAddCity, setShowAddCity] = useState(false);

  const [newSocietyName, setNewSocietyName] = useState("");
  const [newSocietyType, setNewSocietyType] = useState<SocietyType>("SECTOR");
  const [showAddSociety, setShowAddSociety] = useState(false);

  const [activeSocietyId, setActiveSocietyId] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState("");

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [newSubsectorName, setNewSubsectorName] = useState("");

  // Loading & Feedback
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(
    null
  );

  const selectedCity = cities.find((c) => c.id === selectedCityId) || cities[0];

  const showFeedback = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  // ── CITY HANDLERS ──────────────────────────────────────────────────────────

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) return;

    setActionLoading(true);
    const res = await createCity(newCityName.trim());
    setActionLoading(false);

    if (res.success && res.city) {
      const createdCity: CityData = { ...res.city, societies: [] };
      setCities((prev) => [...prev, createdCity]);
      setSelectedCityId(createdCity.id);
      setNewCityName("");
      setShowAddCity(false);
      showFeedback(`City "${createdCity.name}" created!`, "success");
    } else {
      showFeedback(res.error || "Failed to create city", "error");
    }
  };

  const handleDeleteCity = async (city: CityData) => {
    if (!confirm(`Delete city "${city.name}" and all its societies and sectors?`)) return;

    setActionLoading(true);
    const res = await deleteCity(city.id);
    setActionLoading(false);

    if (res.success) {
      setCities((prev) => prev.filter((c) => c.id !== city.id));
      const remaining = cities.filter((c) => c.id !== city.id);
      if (remaining.length > 0) setSelectedCityId(remaining[0].id);
      showFeedback(`City "${city.name}" deleted.`, "success");
    } else {
      showFeedback(res.error || "Failed to delete city", "error");
    }
  };

  // ── SOCIETY HANDLERS ───────────────────────────────────────────────────────

  const handleAddSociety = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocietyName.trim() || !selectedCity) return;

    setActionLoading(true);
    const res = await createSociety({
      cityId: selectedCity.id,
      name: newSocietyName.trim(),
      type: newSocietyType,
    });
    setActionLoading(false);

    if (res.success && res.society) {
      const created: SocietyData = { ...res.society, items: [] };
      setCities((prev) =>
        prev.map((c) =>
          c.id === selectedCity.id
            ? { ...c, societies: [...c.societies, created] }
            : c
        )
      );
      setNewSocietyName("");
      setShowAddSociety(false);
      showFeedback(`Society "${created.name}" created!`, "success");
    } else {
      showFeedback(res.error || "Failed to create society", "error");
    }
  };

  const handleDeleteSociety = async (society: SocietyData) => {
    if (!confirm(`Delete society "${society.name}" and all its contents?`)) return;

    setActionLoading(true);
    const res = await deleteSociety(society.id);
    setActionLoading(false);

    if (res.success) {
      setCities((prev) =>
        prev.map((c) =>
          c.id === selectedCity.id
            ? { ...c, societies: c.societies.filter((s) => s.id !== society.id) }
            : c
        )
      );
      showFeedback(`Society "${society.name}" deleted.`, "success");
    } else {
      showFeedback(res.error || "Failed to delete society", "error");
    }
  };

  // ── ITEM (PHASE/SECTOR/BLOCK) HANDLERS ─────────────────────────────────────

  const handleAddItem = async (society: SocietyData) => {
    if (!newItemName.trim()) return;

    setActionLoading(true);
    const res = await createSocietyItem({
      societyId: society.id,
      name: newItemName.trim(),
    });
    setActionLoading(false);

    if (res.success && res.item) {
      setCities((prev) =>
        prev.map((c) => ({
          ...c,
          societies: c.societies.map((s) =>
            s.id === society.id ? { ...s, items: [...s.items, res.item as any] } : s
          ),
        }))
      );
      setNewItemName("");
      setActiveSocietyId(null);
      showFeedback(
        `Added "${res.item.name}"${
          society.type === "SECTOR" ? " with 4 auto-generated subsectors!" : "!"
        }`,
        "success"
      );
    } else {
      showFeedback(res.error || "Failed to add item", "error");
    }
  };

  const handleDeleteItem = async (societyId: string, item: SocietyItemData) => {
    if (!confirm(`Delete "${item.name}"?`)) return;

    setActionLoading(true);
    const res = await deleteSocietyItem(item.id);
    setActionLoading(false);

    if (res.success) {
      setCities((prev) =>
        prev.map((c) => ({
          ...c,
          societies: c.societies.map((s) =>
            s.id === societyId
              ? { ...s, items: s.items.filter((i) => i.id !== item.id) }
              : s
          ),
        }))
      );
      showFeedback(`Deleted "${item.name}".`, "success");
    } else {
      showFeedback(res.error || "Failed to delete item", "error");
    }
  };

  // ── SUBSECTOR HANDLERS ─────────────────────────────────────────────────────

  const handleAddSubsector = async (item: SocietyItemData) => {
    if (!newSubsectorName.trim()) return;

    setActionLoading(true);
    const res = await addSubsector(item.id, newSubsectorName.trim());
    setActionLoading(false);

    if (res.success && res.item) {
      setCities((prev) =>
        prev.map((c) => ({
          ...c,
          societies: c.societies.map((s) => ({
            ...s,
            items: s.items.map((i) =>
              i.id === item.id ? { ...i, subsectors: res.item.subsectors } : i
            ),
          })),
        }))
      );
      setNewSubsectorName("");
      setActiveItemId(null);
      showFeedback(`Added subsector!`, "success");
    } else {
      showFeedback(res.error || "Failed to add subsector", "error");
    }
  };

  const handleRemoveSubsector = async (item: SocietyItemData, sub: string) => {
    setActionLoading(true);
    const res = await removeSubsector(item.id, sub);
    setActionLoading(false);

    if (res.success && res.item) {
      setCities((prev) =>
        prev.map((c) => ({
          ...c,
          societies: c.societies.map((s) => ({
            ...s,
            items: s.items.map((i) =>
              i.id === item.id ? { ...i, subsectors: res.item.subsectors } : i
            ),
          })),
        }))
      );
      showFeedback(`Removed subsector "${sub}".`, "success");
    } else {
      showFeedback(res.error || "Failed to remove subsector", "error");
    }
  };

  // ── MASTER SEEDER ──────────────────────────────────────────────────────────

  const handleSeedDefaults = async () => {
    if (
      !confirm(
        "Seed or sync default master locations for Islamabad & Rawalpindi (including CDA Sectors with auto-subsectors, DHA, Bahria, Gulberg Greens, etc.)?"
      )
    )
      return;

    setActionLoading(true);
    const res = await seedMasterLocations();
    setActionLoading(false);

    if (res.success) {
      window.location.reload();
    } else {
      showFeedback(res.error || "Failed to seed default locations", "error");
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* ── Page Header & Seed Button ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-primary-950 flex items-center gap-2.5">
            <MapPin className="h-6 w-6 text-accent-500" />
            Location Management
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Dynamic database-backed locations: Cities → Societies → Phases / Sectors / Blocks → Subsectors.
          </p>
        </div>

        <button
          onClick={handleSeedDefaults}
          disabled={actionLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-primary-800 text-xs font-bold rounded-xl transition-all border border-neutral-200 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4 text-accent-600" />
          Seed Master Locations
        </button>
      </div>

      {/* ── Status Message Alert ─────────────────────────────────────────────── */}
      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2.5 border transition-all ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* ── City Switcher Bar ─────────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs flex flex-wrap items-center gap-2 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider px-2 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-accent-500" />
            Cities:
          </span>
          {cities.map((city) => (
            <div key={city.id} className="relative group inline-flex items-center">
              <button
                onClick={() => setSelectedCityId(city.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCityId === city.id
                    ? "bg-primary-900 text-white shadow-sm"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900"
                }`}
              >
                {city.name}
                <span className="ml-1.5 opacity-60 font-normal">
                  ({city.societies.length})
                </span>
              </button>
              {cities.length > 1 && (
                <button
                  onClick={() => handleDeleteCity(city)}
                  title={`Delete ${city.name}`}
                  className="opacity-0 group-hover:opacity-100 -ml-2 p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-opacity"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}

          {showAddCity ? (
            <form onSubmit={handleAddCity} className="inline-flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                placeholder="City Name"
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <button
                type="submit"
                disabled={actionLoading}
                className="px-3 py-1.5 bg-accent-500 text-white text-xs font-bold rounded-xl hover:bg-accent-600"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowAddCity(false)}
                className="px-2 py-1.5 text-neutral-400 hover:text-neutral-600 text-xs"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              onClick={() => setShowAddCity(true)}
              className="px-3 py-2 text-xs font-bold rounded-xl border border-dashed border-neutral-300 text-neutral-500 hover:text-neutral-900 hover:border-neutral-400 inline-flex items-center gap-1 cursor-pointer transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              Add City
            </button>
          )}
        </div>

        {selectedCity && (
          <button
            onClick={() => setShowAddSociety(true)}
            className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold rounded-xl shadow-sm transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" />
            Add Society / Area in {selectedCity.name}
          </button>
        )}
      </div>

      {/* ── Add Society Modal Form ────────────────────────────────────────────── */}
      {showAddSociety && selectedCity && (
        <form
          onSubmit={handleAddSociety}
          className="bg-accent-50/70 border border-accent-200 p-5 rounded-2xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-accent-900 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="h-4 w-4 text-accent-600" />
              New Society / Area in {selectedCity.name}
            </h3>
            <button
              type="button"
              onClick={() => setShowAddSociety(false)}
              className="text-xs text-neutral-400 hover:text-neutral-600"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                Society Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. DHA Islamabad, CDA Sectors, Bahria Town"
                value={newSocietyName}
                onChange={(e) => setNewSocietyName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                Subdivision Type *
              </label>
              <select
                value={newSocietyType}
                onChange={(e) => setNewSocietyType(e.target.value as SocietyType)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 font-bold"
              >
                <option value="SECTOR">SECTOR (Auto-generates subsectors 1-4)</option>
                <option value="PHASE">PHASE (e.g. Phase 1, Phase 2)</option>
                <option value="BLOCK">BLOCK (e.g. Block A, Block B)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddSociety(false)}
              className="px-4 py-2 text-xs font-bold text-neutral-500 hover:text-neutral-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              {actionLoading ? "Creating..." : "Create Society"}
            </button>
          </div>
        </form>
      )}

      {/* ── Societies & Items Hierarchy Cards ─────────────────────────────────── */}
      {selectedCity ? (
        <div className="space-y-4">
          {selectedCity.societies.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-neutral-200">
              <Building2 className="h-10 w-10 text-neutral-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-neutral-600">
                No societies configured for {selectedCity.name} yet.
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                Click &quot;Add Society&quot; or &quot;Seed Master Locations&quot; above to initialize.
              </p>
            </div>
          ) : (
            selectedCity.societies.map((society) => (
              <div
                key={society.id}
                className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden"
              >
                {/* Society Header */}
                <div className="p-4 sm:p-5 bg-neutral-50/70 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-accent-100 text-accent-700 flex items-center justify-center font-black text-xs">
                      {society.type.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-primary-950 flex items-center gap-2">
                        {society.name}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-100 text-primary-800">
                          {society.type}
                        </span>
                      </h2>
                      <p className="text-[11px] text-neutral-500">
                        {society.items.length}{" "}
                        {society.type === "SECTOR"
                          ? "Sectors"
                          : society.type === "PHASE"
                          ? "Phases"
                          : "Blocks"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveSocietyId(
                          activeSocietyId === society.id ? null : society.id
                        );
                        setNewItemName("");
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-neutral-100 text-primary-800 border border-neutral-200 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-accent-500" />
                      Add{" "}
                      {society.type === "SECTOR"
                        ? "Sector"
                        : society.type === "PHASE"
                        ? "Phase"
                        : "Block"}
                    </button>
                    <button
                      onClick={() => handleDeleteSociety(society)}
                      className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete society"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Inline Add Item Form */}
                {activeSocietyId === society.id && (
                  <div className="p-4 bg-accent-50/40 border-b border-accent-100 flex items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      placeholder={
                        society.type === "SECTOR"
                          ? "e.g. F-7 (subsectors 1-4 will auto-generate)"
                          : society.type === "PHASE"
                          ? "e.g. Phase 2"
                          : "e.g. Block A"
                      }
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddItem(society);
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 font-bold"
                    />
                    <button
                      onClick={() => handleAddItem(society)}
                      disabled={actionLoading || !newItemName.trim()}
                      className="px-4 py-1.5 bg-accent-500 text-white text-xs font-bold rounded-xl hover:bg-accent-600 cursor-pointer disabled:opacity-50"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => setActiveSocietyId(null)}
                      className="px-3 py-1.5 text-xs text-neutral-500 hover:text-neutral-700"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Items Grid */}
                <div className="p-4 sm:p-5">
                  {society.items.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic">
                      No items yet. Click &quot;Add {society.type}&quot; to add one.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
                      {society.items.map((item) => (
                        <div
                          key={item.id}
                          className="border border-neutral-200 rounded-xl p-3 bg-neutral-50/50 hover:bg-white hover:border-neutral-300 transition-all flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-primary-900">
                              {item.name}
                            </span>
                            <div className="flex items-center gap-1">
                              {society.type === "SECTOR" && (
                                <button
                                  onClick={() => toggleExpand(item.id)}
                                  className="text-[10px] text-accent-700 hover:text-accent-900 font-bold inline-flex items-center gap-0.5 cursor-pointer"
                                >
                                  {expandedItems[item.id] ? (
                                    <ChevronDown className="h-3 w-3" />
                                  ) : (
                                    <ChevronRight className="h-3 w-3" />
                                  )}
                                  {item.subsectors.length} Sub
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteItem(society.id, item)}
                                className="text-neutral-300 hover:text-red-500 p-0.5"
                                title="Delete"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          {/* Subsector Chips (Expanded view) */}
                          {society.type === "SECTOR" && expandedItems[item.id] && (
                            <div className="pt-2 border-t border-neutral-200/80 space-y-2">
                              <div className="flex flex-wrap gap-1">
                                {item.subsectors.map((sub) => (
                                  <span
                                    key={sub}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-50 text-accent-800 text-[10px] font-bold border border-accent-200"
                                  >
                                    {sub}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveSubsector(item, sub)}
                                      className="text-accent-400 hover:text-accent-800 cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </span>
                                ))}
                              </div>

                              {/* Add Subsector Input */}
                              {activeItemId === item.id ? (
                                <div className="flex items-center gap-1 pt-1">
                                  <input
                                    type="text"
                                    autoFocus
                                    placeholder={`e.g. ${item.name}/5`}
                                    value={newSubsectorName}
                                    onChange={(e) => setNewSubsectorName(e.target.value)}
                                    className="flex-1 px-2 py-1 text-[11px] rounded-lg border border-neutral-200 bg-white font-medium"
                                  />
                                  <button
                                    onClick={() => handleAddSubsector(item)}
                                    className="px-2 py-1 bg-accent-500 text-white text-[10px] font-bold rounded-lg"
                                  >
                                    Add
                                  </button>
                                  <button
                                    onClick={() => setActiveItemId(null)}
                                    className="text-[10px] text-neutral-400"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    setNewSubsectorName("");
                                  }}
                                  className="text-[10px] font-bold text-accent-600 hover:text-accent-800 inline-flex items-center gap-1 pt-1"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                  Add Subsector
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
