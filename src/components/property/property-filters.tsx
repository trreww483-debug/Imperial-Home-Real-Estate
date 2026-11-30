"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { Search, Filter, ChevronDown, MapPin } from "lucide-react";
import { ISLAMABAD_SECTORS } from "@/config/locations";

export function PropertyFilters() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const [query,   setQuery]   = useState(searchParams.get("query")   || "");
  const [sector,  setSector]  = useState(searchParams.get("sector")  || "");
  const [sectorsList, setSectorsList] = useState<string[]>([...ISLAMABAD_SECTORS]);
  const [type,    setType]    = useState(searchParams.get("type")    || "");
  const [category,setCategory]= useState(searchParams.get("category")|| "");
  const [minPrice,setMinPrice]= useState(searchParams.get("minPrice")|| "");
  const [maxPrice,setMaxPrice]= useState(searchParams.get("maxPrice")|| "");
  const [bedrooms,setBedrooms]= useState(searchParams.get("bedrooms")|| "");
  const [showPrice, setShowPrice] = useState(false);

  useEffect(() => {
    fetch("/api/locations")
      .then((res) => (res.ok ? res.json() : []))
      .then((cities) => {
        if (!Array.isArray(cities)) return;
        const allItems: string[] = [];
        for (const c of cities) {
          for (const s of c.societies || []) {
            for (const item of s.items || []) {
              if (item.name && !allItems.includes(item.name)) {
                allItems.push(item.name);
              }
            }
          }
        }
        if (allItems.length > 0) {
          setSectorsList((prev) => Array.from(new Set([...prev, ...allItems])));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setQuery   (searchParams.get("query")   || "");
    setSector  (searchParams.get("sector")  || "");
    setType    (searchParams.get("type")    || "");
    setCategory(searchParams.get("category")|| "");
    setMinPrice(searchParams.get("minPrice")|| "");
    setMaxPrice(searchParams.get("maxPrice")|| "");
    setBedrooms(searchParams.get("bedrooms")|| "");
  }, [searchParams]);

  const applyFilters = useCallback(
    (e?: React.FormEvent, override?: { key: string; value: string }) => {
      if (e && e.preventDefault) e.preventDefault();
      setShowPrice(false);
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", "1");

      const state: Record<string, string> = { query, sector, type, category, minPrice, maxPrice, bedrooms };
      if (override) {
        state[override.key] = override.value;
      }

      if (state.query)    params.set("query", state.query);       else params.delete("query");
      if (state.sector)   params.set("sector", state.sector);     else params.delete("sector");
      if (state.type)     params.set("type", state.type);         else params.delete("type");
      if (state.category) params.set("category", state.category); else params.delete("category");
      if (state.minPrice) params.set("minPrice", state.minPrice); else params.delete("minPrice");
      if (state.maxPrice) params.set("maxPrice", state.maxPrice); else params.delete("maxPrice");
      if (state.bedrooms) params.set("bedrooms", state.bedrooms); else params.delete("bedrooms");

      // Clean up legacy params
      params.delete("city");
      params.delete("society");
      params.delete("phase");

      const targetPath = pathname === "/properties" ? pathname : "/properties";
      router.push(`${targetPath}?${params.toString()}`);
    },
    [query, sector, type, category, minPrice, maxPrice, bedrooms, pathname, router, searchParams]
  );

  const clearFilters = () => {
    setQuery(""); setSector(""); setType("");
    setCategory(""); setMinPrice(""); setMaxPrice(""); setBedrooms("");
    const targetPath = pathname === "/properties" ? pathname : "/properties";
    router.push(targetPath);
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 transition-all">
      <form onSubmit={applyFilters} className="flex flex-col gap-4">

        {/* ── ROW 1: Main Search Bar ── */}
        <div className="flex bg-white/90 backdrop-blur-md rounded-full shadow-xl shadow-primary-950/10 p-1.5 border border-white/50">
          <div className="flex-1 relative flex items-center">
            <Search className="absolute left-6 h-5 w-5 text-primary-400" />
            <input
              type="text"
              placeholder="Search by sector (F-6, F-7, F-8, F-10, F-11), title, or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full border-0 bg-transparent pl-14 pr-4 py-3.5 text-base font-medium text-primary-900 outline-none focus:outline-none focus:ring-0 placeholder:text-neutral-400"
            />
            {query && (
              <button 
                type="button" 
                onClick={() => setQuery("")}
                className="absolute right-4 text-neutral-400 hover:text-neutral-600"
              >
                <Filter className="h-4 w-4 hidden" /> {/* Just for spacing or use X icon */}
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-8 py-3.5 text-sm font-bold text-white bg-accent-500 rounded-full hover:bg-accent-600 shadow-md hover:shadow-lg hover:shadow-accent-500/25 transition-all shrink-0 ml-2 cursor-pointer"
          >
            Search
          </button>
        </div>

        {/* ── ROW 2: Filter Pills ── */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 justify-center px-1">
          
          {/* Islamabad Badge */}
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/50 text-[11px] font-extrabold text-primary-900 shrink-0 shadow-xs">
            <MapPin className="h-3 w-3 text-accent-500" />
            <span>Islamabad Exclusive</span>
          </div>

          {/* Sale / Rent Toggle */}
          <div className="flex rounded-full bg-white/60 backdrop-blur-md p-1 shadow-sm border border-white/40 shrink-0">
            {[{ v: "", l: "All" }, { v: "SALE", l: "Sale" }, { v: "RENT", l: "Rent" }, { v: "INVESTMENT", l: "Investment" }].map(({ v, l }) => (
              <button key={v} type="button" onClick={() => { setType(v); applyFilters(undefined, { key: "type", value: v }); }}
                className={`px-3.5 py-1.5 text-[11px] font-bold rounded-full transition-all cursor-pointer ${
                  type === v ? "bg-primary-900 text-white shadow-sm" : "text-primary-700 hover:text-primary-900 hover:bg-white/50"
                }`}>
                {l}
              </button>
            ))}
          </div>

          <div className="w-px h-6 bg-white/40 mx-0.5 hidden lg:block"></div>

          {/* Filter Dropdowns */}
          {[
            {
              label: "Sector",
              val: sector,
              set: setSector,
              options: sectorsList.map(s => ({ value: s, label: s.startsWith("Sector") || s.startsWith("Phase") || s.startsWith("Block") ? s : `Sector ${s}` }))
            },
            {
              label: "Type",
              val: category,
              set: setCategory,
              options: [
                { value: "HOUSE", label: "House" },
                { value: "UPPER_PORTION", label: "Upper Portion" },
                { value: "LOWER_PORTION", label: "Lower Portion" },
                { value: "APARTMENT", label: "Apartment" },
                { value: "VILLA", label: "Villa" },
                { value: "PLOT", label: "Plot" },
                { value: "COMMERCIAL", label: "Commercial" },
                { value: "SHOP", label: "Shop" },
                { value: "FARMHOUSE", label: "Farm House" }
              ]
            },
            {
              label: "Beds",
              val: bedrooms,
              set: setBedrooms,
              options: [1, 2, 3, 4, 5].map(b => ({ value: b.toString(), label: `${b}+ Beds` }))
            }
          ].map((filter, idx) => (
            <div key={idx} className="relative group shrink-0">
              <select
                value={filter.val}
                onChange={(e) => { 
                  filter.set(e.target.value); 
                  let stateKey = filter.label.toLowerCase();
                  if (filter.label === "Type") stateKey = "category";
                  if (filter.label === "Beds") stateKey = "bedrooms";
                  applyFilters(undefined, { key: stateKey, value: e.target.value });
                }}
                className={`appearance-none bg-none [&::-ms-expand]:hidden cursor-pointer rounded-full border border-white/40 backdrop-blur-md pl-3 pr-7 py-1.5 text-[11px] font-bold transition-all outline-none focus:ring-2 focus:ring-accent-500 shadow-sm ${
                  filter.val ? "bg-primary-900 text-white border-primary-900" : "bg-white/80 text-primary-800 hover:bg-white"
                }`}
              >
                <option value="">{filter.label === "Sector" ? "All Sectors" : filter.label}</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 pointer-events-none transition-colors ${
                filter.val ? "text-white/70" : "text-primary-500 group-hover:text-primary-900"
              }`} />
            </div>
          ))}

          {/* Price Button */}
          <div className="relative shrink-0">
            <button type="button" onClick={() => setShowPrice(!showPrice)}
              className={`flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-full border backdrop-blur-md shadow-sm transition-all ${
                minPrice || maxPrice 
                  ? "bg-primary-900 text-white border-primary-900" 
                  : "bg-white/80 text-primary-800 border-white/40 hover:bg-white"
              }`}>
              Price
              <ChevronDown className={`h-3.5 w-3.5 ${minPrice || maxPrice ? "text-white/70" : "text-primary-500"}`} />
            </button>
            {showPrice && (
              <div className="absolute top-full left-0 md:right-0 md:left-auto mt-2 w-72 bg-white rounded-2xl shadow-xl border border-neutral-100 p-5 z-50 animate-in slide-in-from-top-2 fade-in duration-200">
                <h4 className="font-bold text-primary-900 mb-4 text-sm">Price Range (Rs)</h4>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 mb-1.5 uppercase tracking-wider">Min</label>
                    <input type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full rounded-xl border-0 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-primary-900 outline-none focus:outline-none ring-1 ring-inset ring-neutral-200 focus:ring-2 focus:ring-inset focus:ring-primary-600 transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 mb-1.5 uppercase tracking-wider">Max</label>
                    <input type="number" placeholder="Any" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full rounded-xl border-0 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-primary-900 outline-none focus:outline-none ring-1 ring-inset ring-neutral-200 focus:ring-2 focus:ring-inset focus:ring-primary-600 transition-all" />
                  </div>
                </div>
                <button type="button" onClick={() => { setShowPrice(false); applyFilters(); }}
                  className="px-4 py-2.5 text-sm font-bold text-white bg-primary-900 rounded-xl hover:bg-primary-800 transition-colors w-full">
                  Apply Price
                </button>
              </div>
            )}
          </div>

          {/* Clear Button */}
          {(query || sector || type || category || minPrice || maxPrice || bedrooms) && (
            <button type="button" onClick={clearFilters}
              className="ml-auto md:ml-2 px-3.5 py-1.5 text-xs font-bold text-accent-700 hover:text-accent-800 bg-white/90 hover:bg-white border border-white/60 shadow-xs rounded-full transition-all cursor-pointer">
              ✕ Clear filters
            </button>
          )}

        </div>
      </form>
    </div>
  );
}
