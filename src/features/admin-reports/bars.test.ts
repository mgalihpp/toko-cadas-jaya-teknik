import assert from "node:assert/strict";
import { test } from "node:test";
import { toBars } from "./bars";
import { rangeLabel } from "./jakarta";
import { compactRupiah } from "./compact-rupiah";
import { fillRows, resolvePeriod, type PeriodInput } from "./period";

function rowsFor(input: Partial<PeriodInput>) {
  const period = resolvePeriod({ mode: "rentang", month: "2026-12", year: 2026, rangeFrom: "", rangeTo: "", ...input });
  if ("error" in period) throw new Error(period.error);
  return fillRows(period, [{ period: "2026-12-08", total: 500, transactions: 2 }]);
}

test("satu bulan digabung per tujuh hari, sisa hari masuk minggu kelima", () => {
  const { unit, bars } = toBars(rowsFor({ mode: "harian" }), "bulanan");
  assert.equal(unit, "minggu");
  assert.deepEqual(bars.map((b) => b.longLabel), ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4", "Minggu 5"]);
  assert.deepEqual(bars[1], {
    label: "Mgg 2",
    longLabel: "Minggu 2",
    from: "2026-12-08",
    to: "2026-12-14",
    total: 500,
    transactions: 2,
  });
  assert.equal(bars[4].to, "2026-12-31");
});

test("rentang panjang berpindah dari hari ke minggu lalu ke bulan", () => {
  const barsSince = (rangeFrom: string) => toBars(rowsFor({ rangeFrom, rangeTo: "2026-12-31" }), "rentang");
  assert.equal(barsSince("2026-12-01").bars.length, 31);
  assert.equal(barsSince("2026-11-30").unit, "minggu");
  const year = barsSince("2026-01-01");
  assert.equal(year.unit, "bulan");
  assert.equal(year.bars.length, 12);
  assert.equal(year.bars[11].total, 500);
});

test("rangeLabel meringkas bulan dan tahun yang sama", () => {
  assert.equal(rangeLabel("2026-12-01", "2026-12-15"), "1 – 15 Des 2026");
  assert.equal(rangeLabel("2026-11-24", "2026-12-23"), "24 Nov – 23 Des 2026");
  assert.equal(rangeLabel("2025-12-24", "2026-01-03"), "24 Des 2025 – 3 Jan 2026");
  assert.equal(rangeLabel("2026-12-05", "2026-12-05"), "5 Des 2026");
  assert.equal(rangeLabel("", ""), "Semua tanggal");
});

test("compactRupiah tidak salah tulis di atas satu miliar", () => {
  assert.equal(compactRupiah(21_600_000), "Rp21,6 jt");
  assert.equal(compactRupiah(1_234_500_000), "Rp1,2 M");
});
