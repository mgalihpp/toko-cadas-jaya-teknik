import assert from "node:assert/strict";
import { test } from "node:test";
import { autoSlug, cleanSlugTyping, slugToSubmit } from "./slug";

const bor = { name: "Bor", slug: "bor" };
const custom = { name: "Bor", slug: "bor-listrik" };

test("slug otomatis mengikuti nama baru", () => {
  assert.equal(autoSlug("Mesin Amplas"), "mesin-amplas");
  assert.equal(autoSlug("Bor Beton", bor), "bor-beton");
  assert.equal(autoSlug(""), "");
});

test("slug yang pernah diatur sendiri tidak berubah saat nama diganti", () => {
  assert.equal(autoSlug("Bor Beton", custom), "bor-listrik");
  assert.equal(slugToSubmit(null, "Bor Beton", custom), "bor-listrik");
});

test("server membuat slug kalau admin tidak mengisinya", () => {
  assert.equal(slugToSubmit(null, "Mesin Amplas"), undefined);
  assert.equal(slugToSubmit("-", "Mesin Amplas"), undefined);
  assert.equal(slugToSubmit(null, "Bor Beton", bor), undefined);
});

test("slug yang diketik dirapikan", () => {
  assert.equal(cleanSlugTyping("Mesin "), "mesin-");
  assert.equal(slugToSubmit("mesin-", "Apa saja"), "mesin");
});
