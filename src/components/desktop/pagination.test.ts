import assert from "node:assert/strict";
import { test } from "node:test";
import { pageNumbers } from "./pagination";

test("semua nomor tampil saat halaman sedikit", () => {
  assert.deepEqual(pageNumbers(2, 3), [1, 2, 3]);
});

test("halaman awal mengikuti desain 1 2 3 4 … 8", () => {
  assert.deepEqual(pageNumbers(1, 8), [1, 2, 3, 4, "gap", 8]);
});

test("halaman aktif selalu tampil di tengah dan di akhir", () => {
  assert.deepEqual(pageNumbers(5, 9), [1, "gap", 4, 5, 6, "gap", 9]);
  assert.deepEqual(pageNumbers(9, 9), [1, "gap", 6, 7, 8, 9]);
});
