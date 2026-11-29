import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAreaUnit(unit?: string | null): string {
  if (!unit) return "Marla";
  const u = unit.toUpperCase().trim();
  if (u === "MARLA") return "Marla";
  if (u === "KANAL") return "Kanal";
  if (u === "SQYD" || u === "SQ_YD" || u === "SQUARE_YARD" || u === "SQUARE_YARDS" || u === "SQ YARD" || u === "SQ YARDS") return "Sq. Yd.";
  if (u === "SQFT" || u === "SQ_FT" || u === "SQUARE_FEET") return "Sq. Ft.";
  return unit;
}

export function formatCategory(cat?: string | null): string {
  if (!cat) return "House";
  const c = cat.toUpperCase().trim();
  if (c === "HOUSE") return "House";
  if (c === "UPPER_PORTION") return "Upper Portion";
  if (c === "LOWER_PORTION") return "Lower Portion";
  if (c === "APARTMENT") return "Apartment";
  if (c === "VILLA") return "Villa";
  if (c === "PLOT") return "Plot";
  if (c === "COMMERCIAL") return "Commercial";
  if (c === "SHOP") return "Shop";
  if (c === "FARMHOUSE") return "Farmhouse";
  if (c === "BUILDING") return "Building";
  return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
}

