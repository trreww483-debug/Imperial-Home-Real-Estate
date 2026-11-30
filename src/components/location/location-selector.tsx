"use client";

import { useState, useEffect, useMemo } from "react";
import { MapPin, Building2, Layers, Compass, Loader2 } from "lucide-react";

export type SocietyType = "PHASE" | "SECTOR" | "BLOCK";

export interface LocationItem {
  id: string;
  name: string;
  subsectors: string[];
}

export interface SocietyData {
  id: string;
  name: string;
  type: SocietyType;
  items: LocationItem[];
}

export interface CityData {
  id: string;
  name: string;
  societies: SocietyData[];
}

export interface LocationSelectorProps {
  initialCity?: string | null;
  initialSociety?: string | null;
  initialItem?: string | null; // phase or sector or block
  initialSubsector?: string | null;
  onChange?: (values: {
    city: string;
    society: string;
    item: string;
    itemType: SocietyType | "";
    subsector: string;
  }) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function LocationSelector({
  initialCity = "Islamabad",
  initialSociety = "",
  initialItem = "",
  initialSubsector = "",
  onChange,
  required = true,
  disabled = false,
  className = "",
}: LocationSelectorProps) {
  const [locations, setLocations] = useState<CityData[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCity, setSelectedCity] = useState<string>(initialCity || "");
  const [selectedSociety, setSelectedSociety] = useState<string>(initialSociety || "");
  const [selectedItem, setSelectedItem] = useState<string>(initialItem || "");
  const [selectedSubsector, setSelectedSubsector] = useState<string>(initialSubsector || "");

  // Load locations from /api/locations
  useEffect(() => {
    let mounted = true;
    async function fetchLocations() {
      try {
        const res = await fetch("/api/locations");
        if (res.ok) {
          const data: CityData[] = await res.json();
          if (mounted) {
            setLocations(data);
            if (!selectedCity && data.length > 0) {
              const defaultCity =
                data.find((c) => c.name.toLowerCase() === "islamabad")?.name ||
                data[0].name;
              setSelectedCity(defaultCity);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load locations:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchLocations();
    return () => {
      mounted = false;
    };
  }, []);

  // Sync initial values when they change externally
  useEffect(() => {
    if (initialCity) setSelectedCity(initialCity);
    if (initialSociety !== undefined) setSelectedSociety(initialSociety || "");
    if (initialItem !== undefined) setSelectedItem(initialItem || "");
    if (initialSubsector !== undefined) setSelectedSubsector(initialSubsector || "");
  }, [initialCity, initialSociety, initialItem, initialSubsector]);

  // Derived current city object
  const currentCityObj = useMemo(() => {
    return locations.find(
      (c) => c.name.toLowerCase() === selectedCity.toLowerCase()
    );
  }, [locations, selectedCity]);

  // Societies available under current city
  const availableSocieties = useMemo(() => {
    return currentCityObj?.societies ?? [];
  }, [currentCityObj]);

  // Derived current society object
  const currentSocietyObj = useMemo(() => {
    return availableSocieties.find(
      (s) => s.name.toLowerCase() === selectedSociety.toLowerCase()
    );
  }, [availableSocieties, selectedSociety]);

  // Items (Phases / Sectors / Blocks) available under current society
  const availableItems = useMemo(() => {
    return currentSocietyObj?.items ?? [];
  }, [currentSocietyObj]);

  // Item type label
  const itemTypeLabel = useMemo(() => {
    if (!currentSocietyObj) return "Phase / Sector / Block";
    switch (currentSocietyObj.type) {
      case "PHASE":
        return "Phase";
      case "SECTOR":
        return "Sector";
      case "BLOCK":
        return "Block";
      default:
        return "Location Area";
    }
  }, [currentSocietyObj]);

  // Current item object
  const currentItemObj = useMemo(() => {
    return availableItems.find(
      (item) => item.name.toLowerCase() === selectedItem.toLowerCase()
    );
  }, [availableItems, selectedItem]);

  // Subsectors available under current item (only for SECTOR with subsectors)
  const availableSubsectors = useMemo(() => {
    if (currentSocietyObj?.type !== "SECTOR" || !currentItemObj) {
      return [];
    }
    return currentItemObj.subsectors ?? [];
  }, [currentSocietyObj, currentItemObj]);

  // Emit changes to parent
  useEffect(() => {
    if (onChange) {
      onChange({
        city: selectedCity,
        society: selectedSociety,
        item: selectedItem,
        itemType: currentSocietyObj?.type || "",
        subsector: selectedSubsector,
      });
    }
  }, [selectedCity, selectedSociety, selectedItem, selectedSubsector, currentSocietyObj]);

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    setSelectedSociety("");
    setSelectedItem("");
    setSelectedSubsector("");
  };

  const handleSocietyChange = (societyName: string) => {
    setSelectedSociety(societyName);
    setSelectedItem("");
    setSelectedSubsector("");
  };

  const handleItemChange = (itemName: string) => {
    setSelectedItem(itemName);
    setSelectedSubsector("");
  };

  const handleSubsectorChange = (subsectorName: string) => {
    setSelectedSubsector(subsectorName);
  };

  const inputClass =
    "w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed";

  // Determine field names for compatibility with server actions
  const phaseValue = currentSocietyObj?.type === "PHASE" ? selectedItem : "";
  const sectorValue = currentSocietyObj?.type === "SECTOR" ? selectedItem : selectedItem;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Hidden inputs to support standard HTML form submissions */}
      <input type="hidden" name="city" value={selectedCity} />
      <input type="hidden" name="society" value={selectedSociety} />
      <input type="hidden" name="phase" value={phaseValue} />
      <input type="hidden" name="sector" value={sectorValue} />
      <input type="hidden" name="subsector" value={selectedSubsector} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {/* 1. City */}
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-accent-500" />
            City {required && <span className="text-red-500">*</span>}
          </label>
          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              disabled={disabled || loading}
              required={required}
              className={inputClass}
            >
              <option value="">Select City</option>
              {locations.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {loading && (
              <Loader2 className="absolute right-3 top-3 h-3.5 w-3.5 animate-spin text-neutral-400 pointer-events-none" />
            )}
          </div>
        </div>

        {/* 2. Society / Master Development */}
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-accent-500" />
            Society / Development {required && <span className="text-red-500">*</span>}
          </label>
          <select
            value={selectedSociety}
            onChange={(e) => handleSocietyChange(e.target.value)}
            disabled={disabled || !selectedCity || availableSocieties.length === 0}
            required={required}
            className={inputClass}
          >
            <option value="">
              {!selectedCity
                ? "Select city first"
                : availableSocieties.length === 0
                ? "No societies found"
                : "Select Society / Area"}
            </option>
            {availableSocieties.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} ({s.type})
              </option>
            ))}
          </select>
        </div>

        {/* 3. Phase / Sector / Block */}
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-accent-500" />
            {itemTypeLabel} {required && <span className="text-red-500">*</span>}
          </label>
          <select
            value={selectedItem}
            onChange={(e) => handleItemChange(e.target.value)}
            disabled={disabled || !selectedSociety || availableItems.length === 0}
            required={required}
            className={inputClass}
          >
            <option value="">
              {!selectedSociety
                ? "Select society first"
                : availableItems.length === 0
                ? `No ${itemTypeLabel.toLowerCase()}s found`
                : `Select ${itemTypeLabel}`}
            </option>
            {availableItems.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Subsector (Conditionally shown only for SECTOR type with subsectors) */}
        {currentSocietyObj?.type === "SECTOR" && availableSubsectors.length > 0 && (
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent-500" />
              Subsector (e.g. {selectedItem}/1, {selectedItem}/2)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSubsectorChange("")}
                className={`px-3 py-2 text-xs font-medium rounded-xl border text-center transition-all ${
                  !selectedSubsector
                    ? "border-accent-500 bg-accent-50 text-accent-700 font-bold"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                }`}
              >
                All / Entire {selectedItem}
              </button>
              {availableSubsectors.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleSubsectorChange(sub)}
                  className={`px-3 py-2 text-xs font-medium rounded-xl border text-center transition-all ${
                    selectedSubsector === sub
                      ? "border-accent-500 bg-accent-50 text-accent-700 font-bold shadow-sm"
                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
