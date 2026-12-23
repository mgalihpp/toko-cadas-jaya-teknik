import assert from "node:assert/strict";
import { test } from "node:test";
import { reviewInput } from "./schemas";

const orderItemId = "6f1c1d2e-3b4a-4c5d-8e6f-7a8b9c0d1e2f";

function messages(input: unknown) {
  const result = reviewInput.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.message);
}

test("rating kosong atau di luar 1-5 memakai pesan desain", () => {
  const expected = "Pilih jumlah bintang 1 sampai 5 sebelum mengirim.";
  assert.deepEqual(messages({ orderItemId, comment: "" }), [expected]);
  assert.deepEqual(messages({ orderItemId, rating: 0, comment: "" }), [expected]);
  assert.deepEqual(messages({ orderItemId, rating: 6, comment: "" }), [expected]);
});

test("komentar 512 karakter meminta kurangi 12", () => {
  assert.deepEqual(messages({ orderItemId, rating: 4, comment: "a".repeat(512) }), [
    "Komentar maksimal 500 karakter. Kurangi 12 karakter lagi.",
  ]);
});

test("komentar dipangkas dan kosong menjadi null", () => {
  assert.equal(reviewInput.parse({ orderItemId, rating: 5, comment: "  oke  " }).comment, "oke");
  assert.equal(reviewInput.parse({ orderItemId, rating: 5, comment: "   " }).comment, null);
  assert.equal(reviewInput.parse({ orderItemId, rating: 5 }).comment, null);
  assert.equal(reviewInput.parse({ orderItemId, rating: 5, comment: "a".repeat(500) }).comment?.length, 500);
});

const photo = { url: "https://abc123.ufs.sh/f/key-1", fileKey: "key-1" };

test("foto ulasan opsional dan maksimal 3", () => {
  assert.deepEqual(reviewInput.parse({ orderItemId, rating: 5 }).photos, []);
  assert.equal(reviewInput.parse({ orderItemId, rating: 5, photos: [photo, photo, photo] }).photos.length, 3);
  assert.deepEqual(messages({ orderItemId, rating: 5, photos: [photo, photo, photo, photo] }), [
    "Maksimal 3 foto per ulasan.",
  ]);
});

test("foto ulasan hanya menerima URL UploadThing", () => {
  const bad = (url: string) => messages({ orderItemId, rating: 5, photos: [{ url, fileKey: "k" }] });
  assert.equal(bad("https://utfs.io/f/abc").length, 0);
  assert.equal(bad("https://evil.example.com/f/abc").length, 1);
  assert.equal(bad("http://abc123.ufs.sh/f/abc").length, 1);
  assert.equal(bad("https://ufs.sh.evil.example.com/f/abc").length, 1);
  assert.ok(bad("bukan url").length > 0);
});
