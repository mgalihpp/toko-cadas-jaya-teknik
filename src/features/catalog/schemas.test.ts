import assert from "node:assert/strict";
import { test } from "node:test";
import {
  catalogHref,
  isReversedPriceRange,
  parseCatalogSearchParams,
  toProductListInput,
} from "./schemas";

test("tautan satu kategori yang lama tetap terbaca", () => {
  assert.equal(catalogHref({ categorySlug: "bor" }), "/produk?kategori=bor");
  assert.deepEqual(parseCatalogSearchParams({ kategori: "bor" }).categorySlugs, ["bor"]);
  assert.deepEqual(parseCatalogSearchParams({ category: "bor" }).categorySlugs, ["bor"]);
});

test("beberapa kategori bolak-balik lewat URL tanpa duplikat", () => {
  const href = catalogHref({ categorySlugs: ["bor", "gerinda"], page: 2 });
  assert.equal(href, "/produk?kategori=bor&kategori=gerinda&hal=2");
  const parsed = parseCatalogSearchParams({ kategori: ["bor", "gerinda", "bor", ""], hal: "2" });
  assert.deepEqual(parsed.categorySlugs, ["bor", "gerinda"]);
  assert.equal(toProductListInput(parsed).page, 2);
});

test("kategori kosong berarti semua kategori", () => {
  assert.equal(parseCatalogSearchParams({ kategori: "" }).categorySlugs, undefined);
  assert.equal(parseCatalogSearchParams({}).categorySlugs, undefined);
});

test("rentang harga terbalik dibuang dari URL", () => {
  const parsed = parseCatalogSearchParams({ min: "900000", max: "100000", kategori: "bor" });
  assert.equal(parsed.minPrice, undefined);
  assert.equal(parsed.maxPrice, undefined);
  assert.deepEqual(parsed.categorySlugs, ["bor"]);
  assert.equal(isReversedPriceRange(900_000, 100_000), true);
});

test("rentang harga sama dan satu batas saja tetap valid", () => {
  const equal = parseCatalogSearchParams({ min: "500000", max: "500000" });
  assert.equal(equal.minPrice, 500_000);
  assert.equal(equal.maxPrice, 500_000);
  assert.equal(isReversedPriceRange(500_000, 500_000), false);

  const onlyMin = parseCatalogSearchParams({ min: "900000" });
  assert.equal(onlyMin.minPrice, 900_000);
  assert.equal(onlyMin.maxPrice, undefined);

  const onlyMax = parseCatalogSearchParams({ max: "100000" });
  assert.equal(onlyMax.minPrice, undefined);
  assert.equal(onlyMax.maxPrice, 100_000);
  assert.equal(isReversedPriceRange(undefined, 100_000), false);
});
