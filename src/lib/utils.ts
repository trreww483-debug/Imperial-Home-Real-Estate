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

