import assert from "node:assert/strict";
import { test } from "node:test";
import { toWhatsAppNumber, whatsAppLink } from "./whatsapp";

test("nomor lokal diawali 0 jadi 62", () => {
  assert.equal(toWhatsAppNumber("0813-1122 3344"), "6281311223344");
});

test("nomor +62 dan 62 tetap", () => {
  assert.equal(toWhatsAppNumber("+62 813 1122 3344"), "6281311223344");
  assert.equal(toWhatsAppNumber("6281311223344"), "6281311223344");
});

test("tautan memuat pesan yang di-encode", () => {
  assert.equal(
    whatsAppLink("0813", "Halo, pesanan CJT-1"),
    "https://wa.me/62813?text=Halo%2C%20pesanan%20CJT-1",
  );
});

test("nomor kosong tidak menghasilkan tautan", () => {
  assert.equal(whatsAppLink("", "x"), null);
  assert.equal(whatsAppLink("  ", "x"), null);
  assert.equal(whatsAppLink(undefined, "x"), null);
});
