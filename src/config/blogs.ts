export const BLOG_CATEGORIES = [
  "Market Insights",
  "CDA Sectors Guide",
  "Investment Advisory",
  "Buy & Sell Guide",
  "Rental Advisory",
  "Legal & CDA Updates",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
