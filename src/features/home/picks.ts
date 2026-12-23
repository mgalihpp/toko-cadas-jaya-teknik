export const HERO_PHOTOS = 4;
export const FEATURED_COUNT = 5;
export const USED_COUNT = 3;
export const RECOMMENDED_COUNT = 10;

type Pickable = { id: string; condition: "baru" | "bekas"; available: number };

function inStockFirst<T extends Pickable>(items: T[]): T[] {
  return [...items.filter((p) => p.available > 0), ...items.filter((p) => p.available <= 0)];
}

/** Isi tiap bagian beranda desktop. Rekomendasi baru mengulang produk kalau katalog terlalu sedikit. */
export function pickDesktopSections<T extends Pickable>(latest: T[], usedPicks: T[]) {
  const featured = inStockFirst(latest.filter((p) => p.condition === "baru")).slice(0, FEATURED_COUNT);
  const used = inStockFirst(usedPicks).slice(0, USED_COUNT);
  const shownIds = new Set([...featured, ...used].map((p) => p.id));
  const recommended = [
    ...inStockFirst(latest.filter((p) => !shownIds.has(p.id))),
    ...inStockFirst(latest.filter((p) => shownIds.has(p.id))),
  ].slice(0, RECOMMENDED_COUNT);
  return { featured, used, recommended };
}
