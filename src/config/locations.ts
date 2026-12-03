export const TARGET_CITY = "Islamabad";

export const ISLAMABAD_SECTORS = [
  "E-7",
  "F-6",
  "F-7",
  "F-8",
  "F-9",
  "F-10",
  "F-11",
  "G-6",
  "G-7",
  "G-8",
  "G-9",
  "G-10",
  "G-11",
  "G-13",
  "G-14",
  "G-15",
  "H-8",
  "H-9",
  "H-11",
  "H-13",
  "I-8",
  "I-9",
  "I-10",
  "I-11",
  "I-12",
  "I-14",
  "D-12",
  "B-17",
] as const;

export type IslamabadSector = (typeof ISLAMABAD_SECTORS)[number];
