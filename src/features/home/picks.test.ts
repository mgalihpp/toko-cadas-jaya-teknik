import assert from "node:assert/strict";
import { test } from "node:test";
import { pickDesktopSections } from "./picks";

const product = (id: string, condition: "baru" | "bekas" = "baru", available = 5) => ({
  id,
  condition,
  available,
});
const ids = (items: { id: string }[]) => items.map((p) => p.id);

test("mendahulukan produk yang masih ada stoknya", () => {
  const latest = [product("habis", "baru", 0), ...["a", "b", "c", "d", "e"].map((id) => product(id))];
  assert.deepEqual(ids(pickDesktopSections(latest, []).featured), ["a", "b", "c", "d", "e"]);
});

test("rekomendasi tidak mengulang bagian lain selama produk cukup", () => {
  const used = [product("x", "bekas"), product("y", "bekas"), product("z", "bekas")];
  const latest = [...used, ...Array.from({ length: 15 }, (_, i) => product(`p${i}`))];
  const picks = pickDesktopSections(latest, used);
  assert.equal(picks.recommended.length, 10);
  const shown = new Set(ids([...picks.featured, ...picks.used]));
  assert.deepEqual(ids(picks.recommended).filter((id) => shown.has(id)), []);
});

test("katalog kecil: produk lain dulu, sisanya diisi ulang tanpa kembar", () => {
  const latest = Array.from({ length: 7 }, (_, i) => product(`p${i}`));
  assert.deepEqual(ids(pickDesktopSections(latest, []).recommended), [
    "p5", "p6", "p0", "p1", "p2", "p3", "p4",
  ]);
});
