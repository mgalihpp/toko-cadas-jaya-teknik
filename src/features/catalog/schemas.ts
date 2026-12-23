import { z } from "zod";

export const SORT_OPTIONS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "termurah", label: "Harga terendah" },
  { value: "termahal", label: "Harga tertinggi" },
] as const;

export type CatalogSort = (typeof SORT_OPTIONS)[number]["value"];

export const CATALOG_PAGE_SIZE = 12;

export type CatalogFilters = {
  q?: string;
  categorySlugs?: string[];
  condition?: "baru" | "bekas";
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort: CatalogSort;
  page: number;
};

const first = (value: unknown) => (Array.isArray(value) ? value[0] : value);
const text = z.preprocess(first, z.string().trim().min(1).max(100).optional().catch(undefined));
const slugs = z.preprocess(
  (value) => {
    const list = (Array.isArray(value) ? value : [value]).filter(
      (v): v is string => typeof v === "string" && v.trim() !== "" && v.length <= 100,
    );
    return list.length > 0 ? [...new Set(list.map((v) => v.trim()))].slice(0, 50) : undefined;
  },
  z.array(z.string()).optional(),
);
const price = z.preprocess(
  (v) => {
    const raw = first(v);
    if (typeof raw !== "string" || raw.trim() === "") return undefined;
    return Number(raw.replace(/\D/g, ""));
  },
  z.number().int().min(0).optional().catch(undefined)
);

const searchParamsSchema = z.object({
  q: text,
  kategori: slugs,
  kondisi: z.preprocess(first, z.enum(["baru", "bekas"]).optional().catch(undefined)),
  min: price,
  max: price,
  tersedia: z.preprocess(first, z.enum(["1"]).optional().catch(undefined)),
  urut: z.preprocess(
    first,
    z.enum(["terbaru", "termurah", "termahal"]).catch("terbaru")
  ),
  hal: z.preprocess(
    (v) => Number(first(v) ?? 1),
    z.number().int().min(1).max(10_000).catch(1)
  ),
});

export const REVERSED_PRICE_MESSAGE = "Harga minimum tidak boleh lebih besar dari harga maksimum";

/** Harga minimum di atas maksimum. Batas yang sama, atau hanya salah satu batas, tetap valid. */
export function isReversedPriceRange(minPrice?: number, maxPrice?: number): boolean {
  return minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice;
}

type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseCatalogSearchParams(params: RawSearchParams): CatalogFilters {
  const p = searchParamsSchema.parse({
    ...params,
    kondisi: params.kondisi ?? params.condition,
    kategori: params.kategori ?? params.category,
  });
  const reversed = isReversedPriceRange(p.min, p.max);
  return {
    q: p.q,
    categorySlugs: p.kategori,
    condition: p.kondisi,
    minPrice: reversed ? undefined : p.min,
    maxPrice: reversed ? undefined : p.max,
    inStock: p.tersedia === "1" ? true : undefined,
    sort: p.urut,
    page: p.hal,
  };
}

/** `categorySlug` untuk tautan ke satu kategori; `categorySlugs` untuk pilihan ganda di katalog. */
export function catalogHref(
  filters: Partial<CatalogFilters> & { categorySlug?: string },
): string {
  const sp = new URLSearchParams();
  if (filters.q) sp.set("q", filters.q);
  if (filters.categorySlug) sp.append("kategori", filters.categorySlug);
  for (const slug of filters.categorySlugs ?? []) sp.append("kategori", slug);
  if (filters.condition) sp.set("kondisi", filters.condition);
  if (filters.minPrice !== undefined) sp.set("min", String(filters.minPrice));
  if (filters.maxPrice !== undefined) sp.set("max", String(filters.maxPrice));
  if (filters.inStock) sp.set("tersedia", "1");
  if (filters.sort && filters.sort !== "terbaru") sp.set("urut", filters.sort);
  if (filters.page && filters.page > 1) sp.set("hal", String(filters.page));
  const query = sp.toString();
  return query ? `/produk?${query}` : "/produk";
}

/** Kosongkan semua filter, tapi biarkan kata kunci dan urutan. */
export const CLEARED_FILTERS = {
  categorySlugs: undefined,
  condition: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  inStock: undefined,
} satisfies Partial<CatalogFilters>;

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return Boolean(
    filters.categorySlugs?.length ||
      filters.condition ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.inStock
  );
}

export function toProductListInput(filters: CatalogFilters) {
  return { ...filters, pageSize: CATALOG_PAGE_SIZE };
}

export const RELATED_LIMIT = 4;

export function relatedProductsInput(categorySlug: string) {
  return { categorySlug, pageSize: RELATED_LIMIT + 1 };
}
