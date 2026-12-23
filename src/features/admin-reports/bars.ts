import type { ReportMode, ReportRow } from "./period";
import { parseYmd } from "./jakarta";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export type ReportBar = {
  /** Teks sumbu di HP. */
  label: string;
  /** Teks sumbu di desktop. */
  longLabel: string;
  from: string;
  to: string;
  total: number;
  transactions: number;
};

export type BarUnit = "hari" | "minggu" | "bulan";

function group(rows: ReportRow[], keyOf: (row: ReportRow, index: number) => string | number) {
  const groups = new Map<string | number, ReportRow[]>();
  rows.forEach((row, i) => {
    const key = keyOf(row, i);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  });
  return [...groups.values()];
}

/** Rentang panjang digabung per minggu atau per bulan supaya batangnya tetap terbaca. */
export function toBars(rows: ReportRow[], mode: ReportMode): { unit: BarUnit; bars: ReportBar[] } {
  const unit: BarUnit =
    mode === "bulanan" ? "minggu" : rows.length <= 31 ? "hari" : rows.length <= 92 ? "minggu" : "bulan";
  const groups = group(rows, (row, i) =>
    unit === "hari" ? i : unit === "minggu" ? Math.floor(i / 7) : row.period.slice(0, 7),
  );
  const bars = groups.map((items, i) => {
    const start = items[0];
    const label =
      mode === "bulanan"
        ? `Mgg ${i + 1}`
        : unit === "bulan"
          ? format(parseYmd(start.period)!, "MMM", { locale: id })
          : start.label;
    return {
      label,
      longLabel: mode === "bulanan" ? `Minggu ${i + 1}` : label,
      from: start.period,
      to: items[items.length - 1].period,
      total: items.reduce((sum, r) => sum + r.total, 0),
      transactions: items.reduce((sum, r) => sum + r.transactions, 0),
    };
  });
  return { unit, bars };
}
