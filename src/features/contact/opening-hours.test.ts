import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOpeningHours } from "./opening-hours";

test("rentang hari dibaca untuk semua hari di dalamnya", () => {
  assert.deepEqual(describeOpeningHours("Senin - Minggu: 07.30 - 20.00"), {
    open: "Senin – Minggu · 07.30 – 20.00",
    closed: "Buka setiap hari",
  });
});

test("hari di luar rentang dianggap libur", () => {
  assert.deepEqual(describeOpeningHours("Senin - Jumat: 08.00 - 17.00"), {
    open: "Senin – Jumat · 08.00 – 17.00",
    closed: "Sabtu, Minggu",
  });
});

test("format per hari dari pengaturan toko", () => {
  const text = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
    .map((day) => `${day}: 08.00 - 17.00`)
    .concat("Minggu: Tutup")
    .join("\n");
  assert.deepEqual(describeOpeningHours(text), { open: "Senin – Sabtu · 08.00 – 17.00", closed: "Minggu" });
});

test("teks bebas tampil apa adanya, teks kosong tidak ada", () => {
  assert.deepEqual(describeOpeningHours("Hubungi toko dulu"), { open: "Hubungi toko dulu", closed: null });
  assert.equal(describeOpeningHours("  "), null);
});
