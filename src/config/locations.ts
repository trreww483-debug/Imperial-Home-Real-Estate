export const TARGET_CITY = "Islamabad";

export const ISLAMABAD_SECTORS = [
  "F-6",
  "F-7",
  "F-8",
  "F-10",
  "F-11",
] as const;

export type IslamabadSector = (typeof ISLAMABAD_SECTORS)[number];
