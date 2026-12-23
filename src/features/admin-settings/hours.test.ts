import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWeek, serializeWeek, summarizeWeek } from "./hours";

test("rentang hari dibaca untuk semua hari di dalamnya", () => {
  const week = parseWeek("Senin - Minggu: 07.30 - 20.00");
  assert.deepEqual(week.Senin, { open: true, from: "07:30", to: "20:00" });
  assert.deepEqual(week.Minggu, { open: true, from: "07:30", to: "20:00" });
  assert.equal(summarizeWeek(week).closed, null);
});

test("baris per hari tetap dibaca, dan hasil simpan bisa dibaca ulang", () => {
  const week = parseWeek("Senin: 09.00 - 15.00\nSabtu: Tutup\nLibur nasional: 08.00 - 10.00");
  assert.deepEqual(week.Senin, { open: true, from: "09:00", to: "15:00" });
  assert.equal(week.Sabtu.open, false);
  assert.deepEqual(parseWeek(serializeWeek(week)), week);
});
