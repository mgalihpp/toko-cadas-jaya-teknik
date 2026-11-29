import assert from "node:assert/strict";
import { test } from "node:test";
import { maskName } from "./mask-name";

test("memakai huruf awal dan huruf akhir nama lengkap", () => {
  assert.equal(maskName("Budi Santoso"), "b***o");
  assert.equal(maskName("Rina Wulandari"), "r***i");
});

test("satu kata dan spasi berlebih", () => {
  assert.equal(maskName("  Budi  "), "b***i");
  assert.equal(maskName("A"), "a***a");
});

test("nama kosong tidak membocorkan apa pun", () => {
  assert.equal(maskName("   "), "***");
});
