import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogHref, parseCatalogSearchParams, toProductListInput } from "./schemas";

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
