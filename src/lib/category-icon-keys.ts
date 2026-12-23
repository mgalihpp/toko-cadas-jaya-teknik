export const CATEGORY_ICON_KEYS = [
  "drill",
  "rotary-hammer",
  "disc",
  "circle-dashed",
  "ruler",
  "flame",
  "gauge",
  "scissors",
  "hammer",
  "wrench",
  "zap",
  "cog",
  "plug",
  "fan",
  "pickaxe",
  "axe",
  "folder",
] as const;

export type CategoryIconKey = (typeof CATEGORY_ICON_KEYS)[number];
