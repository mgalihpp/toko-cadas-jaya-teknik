import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { formatRupiah } from "@/lib/format";
import type { BarUnit, ReportBar } from "../bars";
import { rangeLabel } from "../jakarta";

type Item = { id: string; name: string; units: number; revenue: number };

// Kolom selebar HP dari kerangka admin dilepas saat mencetak supaya laporan memenuhi kertas.
const PRINT_CSS = `
@page { size: A4 portrait; margin: 14mm; }
@media print {
  :has(.cjt-report-print) {
    max-width: none !important;
    min-height: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    box-shadow: none !important;
  }
}`;

const UNIT_HEAD: Record<BarUnit, string> = { hari: "Tanggal", minggu: "Minggu", bulan: "Bulan" };

function PrintTable({
  title,
  head,
  rows,
  foot,
}: {
  title: string;
  head: [string, string, string];
  rows: { key: string; cells: [string, string, string] }[];
  foot?: [string, string, string];
}) {
  const align = (i: number) => (i === 0 ? "py-1.5 text-left" : "w-[130px] py-1.5 text-right tabular-nums");
  return (
    <section className={rows.length <= 10 ? "break-inside-avoid" : undefined}>
      <h2 className="mb-1.5 text-[15px] font-bold break-after-avoid">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm">Belum ada penjualan pada periode ini.</p>
      ) : (
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b-2 border-ink-900">
              {head.map((cell, i) => (
                <th key={cell} scope="col" className={align(i)}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="break-inside-avoid border-b border-ink-300">
                {row.cells.map((cell, i) => (
                  <td key={i} className={align(i)}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
            {foot ? (
              <tr className="break-inside-avoid font-bold">
                {foot.map((cell, i) => (
                  <td key={i} className={align(i)}>
                    {cell}
                  </td>
                ))}
              </tr>
            ) : null}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** Versi cetak laporan. Hasil PDF jadi sama, dari HP maupun desktop. */
export function ReportPrint({
  caption,
  today,
  unit,
  bars,
  total,
  transactions,
  deltaText,
  sold,
  products,
  categories,
}: {
  caption: string;
  today: Date;
  unit: BarUnit;
  bars: ReportBar[];
  total: number;
  transactions: number;
  deltaText: string;
  sold?: { units: number; products: number };
  products: Item[];
  categories: Item[];
}) {
  const facts = [
    ["Total penjualan", formatRupiah(total), deltaText],
    [
      "Jumlah transaksi",
      String(transactions),
      `Rata-rata ${formatRupiah(transactions > 0 ? Math.round(total / transactions) : 0)}`,
    ],
    ["Produk terjual", String(sold?.units ?? 0), `${sold?.products ?? 0} jenis produk`],
  ];
  const ranked = (items: Item[]) =>
    items.map((item, i) => ({
      key: item.id,
      cells: [`${i + 1}. ${item.name}`, String(item.units), formatRupiah(item.revenue)] as [string, string, string],
    }));
  return (
    <div className="cjt-report-print hidden bg-white text-ink-900 print:block">
      <style>{PRINT_CSS}</style>
      <div className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 border-b-2 border-ink-900 pb-3">
          <div>
            <p className="text-sm font-bold">Cadas Jaya Teknik</p>
            <p className="text-[22px] font-bold">Laporan penjualan</p>
            <p className="text-sm">Periode {caption}</p>
          </div>
          <p className="text-xs">Dicetak {format(today, "d MMMM yyyy", { locale: localeId })}</p>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {facts.map(([label, value, hint]) => (
            <div key={label} className="rounded-lg border border-ink-300 p-3">
              <dt className="text-xs">{label}</dt>
              <dd className="text-lg font-bold">{value}</dd>
              <dd className="text-xs">{hint}</dd>
            </div>
          ))}
        </dl>
        <PrintTable
          title={`Penjualan per ${unit}`}
          head={[UNIT_HEAD[unit], "Transaksi", "Penjualan"]}
          rows={bars.map((b) => ({
            key: b.from,
            cells: [
              b.longLabel.startsWith("Minggu") ? `${b.longLabel} (${rangeLabel(b.from, b.to)})` : rangeLabel(b.from, b.to),
              String(b.transactions),
              formatRupiah(b.total),
            ],
          }))}
          foot={["Total", String(transactions), formatRupiah(total)]}
        />
        <PrintTable title="10 produk terlaris" head={["Produk", "Unit", "Nilai penjualan"]} rows={ranked(products)} />
        <PrintTable title="10 kategori terlaris" head={["Kategori", "Unit", "Nilai penjualan"]} rows={ranked(categories)} />
      </div>
    </div>
  );
}
