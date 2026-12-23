import { CATEGORY_ICON_KEYS, type CategoryIconKey } from "./category-icon-keys";

export const CATEGORY_ICON_LABELS: Record<CategoryIconKey, string> = {
  drill: "Bor",
  "rotary-hammer": "Hammer drill",
  disc: "Gerinda",
  "circle-dashed": "Sirkel",
  ruler: "Serut",
  flame: "Las",
  gauge: "Kompresor",
  scissors: "Potong",
  hammer: "Palu",
  wrench: "Kunci",
  zap: "Listrik",
  cog: "Mesin",
  plug: "Kabel",
  fan: "Kipas",
  pickaxe: "Beliung",
  axe: "Kapak",
  folder: "Umum",
};

const FALLBACK_BY_SLUG: [string, CategoryIconKey][] = [
  ["bor", "drill"],
  ["gerinda", "disc"],
  ["sirkel", "circle-dashed"],
  ["serut", "ruler"],
  ["las", "flame"],
  ["kompresor", "gauge"],
  ["cutting", "scissors"],
  ["potong", "scissors"],
  ["palu", "hammer"],
  ["hammer", "rotary-hammer"],
  ["aksesoris", "wrench"],
];

export function isCategoryIconKey(icon: string | null | undefined): icon is CategoryIconKey {
  return CATEGORY_ICON_KEYS.some((key) => key === icon);
}

export function resolveCategoryIcon(icon: string | null | undefined, slug: string): CategoryIconKey {
  if (isCategoryIconKey(icon)) return icon;
  const words = slug.split("-");
  return FALLBACK_BY_SLUG.find(([word]) => words.includes(word))?.[1] ?? "folder";
}
