"use client";

import { useQuery } from "@tanstack/react-query";
import { addDays, addMonths, differenceInCalendarDays, format, subDays } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  BanknoteIcon,
  CalendarIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  PackageIcon,
  ReceiptTextIcon,
  WalletIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { adminContentClass, adminTopActionClass, KpiCard, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { ErrorState } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { toBars } from "../bars";
import { compactRupiah } from "../compact-rupiah";
import { downloadCsv, toCsv } from "../csv";
import { jakartaDayStart, jakartaToday, rangeLabel, toYmd } from "../jakarta";
import { fillRows, longLabel, resolvePeriod, type ReportMode, type ReportPeriod } from "../period";
import { buildXlsx, downloadBlob } from "../xlsx";
import { DateRangePicker, MonthPicker } from "./period-pickers";
import { ReportPrint } from "./report-print";

const MODES: { value: ReportMode; label: string }[] = [
  { value: "harian", label: "Harian" },
  { value: "bulanan", label: "Bulanan" },
  { value: "rentang", label: "Rentang" },
];

function previous(period: ReportPeriod, mode: ReportMode): { from: Date; to: Date } {
  if (mode === "rentang") {
    const days = differenceInCalendarDays(period.to, period.from);
    return { from: addDays(period.from, -days), to: period.from };
  }
  return { from: addMonths(period.from, -1), to: period.from };
}

export type RankItem = { id: string; name: string; units: number; revenue: number };

const rankListClass = "mt-2 flex flex-col gap-2.5";

function PhoneKpi({
  icon: Icon,
  iconClass,
  label,
  value,
  note,
  noteClass,
}: {
  icon: LucideIcon;
  iconClass: string;
  label: string;
  value: React.ReactNode;
  note: React.ReactNode;
  noteClass: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-ink-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <span className={cn("flex size-[34px] items-center justify-center rounded-[10px]", iconClass)}>
          <Icon className="size-5" strokeWidth={2} />
        </span>
        <p className="text-xs font-medium text-ink-500">{label}</p>
      </div>
      <p className="text-2xl font-bold text-ink-900">{value}</p>
      <p className={cn("text-xs font-medium", noteClass)}>{note}</p>
    </div>
  );
}

/** Angka ringkasan laporan. Nilai yang belum ada datanya diisi kerangka oleh pemanggilnya. */
function ReportKpis({
  total,
  delta,
  falling,
  count,
  average,
  sold,
  soldHint,
}: Record<"total" | "delta" | "count" | "average" | "sold" | "soldHint", React.ReactNode> & { falling: boolean }) {
  return (
    <>
      <div className="hidden gap-4 lg:flex">
        <KpiCard
          icon={BanknoteIcon}
          tone="green"
          label="Total penjualan"
          value={total}
          hint={<span className={cn(falling && "text-error")}>{delta}</span>}
        />
        <KpiCard icon={ReceiptTextIcon} tone="blue" label="Jumlah transaksi" value={count} hint={average} />
        <KpiCard icon={PackageIcon} tone="blue" label="Produk terjual" value={sold} hint={soldHint} />
      </div>
      <div className="grid grid-cols-2 gap-2.5 p-3 lg:hidden">
        <PhoneKpi
          icon={WalletIcon}
          iconClass="bg-success-soft text-success"
          label="Total penjualan"
          value={total}
          note={delta}
          noteClass={falling ? "text-error" : "text-success"}
        />
        <PhoneKpi
          icon={ReceiptTextIcon}
          iconClass="bg-brand-100 text-brand-600"
          label="Jumlah transaksi"
          value={count}
          note={average}
          noteClass="text-brand-600"
        />
      </div>
    </>
  );
}

const chartRowClass = "lg:flex lg:items-start lg:gap-4";
const chartPanelClass = cn(
  "mx-3 flex flex-col gap-2 rounded-xl lg:rounded-[12px] border border-ink-200 bg-white p-3.5 lg:mx-0 lg:min-w-0 lg:flex-[1.4]",
  panelClass,
);
const chartTitleClass = "text-[15px] leading-[1.35] font-bold text-ink-900 lg:text-[17px]";
const topProductsClass = cn("hidden min-w-0 flex-1 flex-col gap-1 lg:flex", panelClass);
const topProductsTitleClass = "text-[17px] leading-[1.35] font-bold text-ink-900";
const topProductRowClass = "flex items-center gap-2 border-b border-ink-200 py-3 leading-[1.35]";

function TopProductsSkeleton() {
  return (
    <div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className={topProductRowClass}>
          <SkeletonText className="flex-1 text-sm" bar="w-4/5" />
          <SkeletonText className="w-[50px] shrink-0 items-end text-[13px]" bar="w-4" />
          <SkeletonText className="w-[72px] shrink-0 items-end text-sm xl:w-[100px]" bar="w-14" />
        </div>
      ))}
    </div>
  );
}

const kpiValue = <SkeletonText bar="w-20" />;
const kpiNote = <SkeletonText bar="w-28" />;
const SKELETON_BARS = ["55%", "80%", "40%", "100%", "65%"];

function ReportSkeleton({ mode }: { mode: ReportMode }) {
  return (
    <div role="status" className="contents">
      <span className="sr-only">Memuat laporan</span>
      <ReportKpis
        falling={false}
        total={kpiValue}
        delta={kpiNote}
        count={kpiValue}
        average={kpiNote}
        sold={kpiValue}
        soldHint={kpiNote}
      />
      <div className={chartRowClass}>
        <div className={chartPanelClass}>
          <p className={chartTitleClass}>{`Penjualan per ${mode === "bulanan" ? "minggu" : "hari"}`}</p>
          <div className="flex items-end gap-2 lg:gap-4 lg:pt-2.5">
            {SKELETON_BARS.map((height, i) => (
              <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <SkeletonText className="hidden text-[11px] leading-[1.35] lg:flex" bar="w-10" />
                <div className="flex h-[130px] w-full items-end lg:h-[220px]">
                  <Skeleton className="w-full rounded-b-none" style={{ height }} />
                </div>
                {mode === "bulanan" ? <SkeletonText className="text-[11px] lg:hidden" bar="w-8" /> : null}
                <SkeletonText className="hidden h-4 text-xs leading-[1.35] lg:flex" bar="w-14" />
              </div>
            ))}
          </div>
        </div>
        <div className={topProductsClass}>
          <p className={topProductsTitleClass}>Produk terlaris</p>
          <TopProductsSkeleton />
        </div>
      </div>
      <RankCharts loading products={[]} categories={[]} />
    </div>
  );
}

function RankChart({
  title,
  hint,
  items,
  valueOf,
  loading,
  className,
}: {
  title: string;
  hint: string;
  items: RankItem[];
  valueOf: (item: RankItem) => number;
  loading: boolean;
  className?: string;
}) {
  const top = Math.max(1, ...items.map(valueOf));
  return (
    <section className={cn("mt-3 flex flex-col gap-1 rounded-xl border border-ink-200 bg-white p-3.5", className)}>
      <h2 className="text-[15px] font-bold text-ink-900">{title}</h2>
      <p className="text-xs text-ink-500">{hint}</p>
      {loading ? (
        <div className={rankListClass}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1">
              <div className="flex h-5 items-center gap-2">
                <span className="w-5 text-xs font-bold text-ink-500">{i + 1}</span>
                <SkeletonText className="flex-1 text-sm" bar="w-4/5" />
                <SkeletonText className="text-xs" bar="w-9" />
                <SkeletonText className="text-sm" bar="w-14" />
              </div>
              <div className="ml-7 h-2">
                <Skeleton className="h-full rounded-full" style={{ width: `${100 - i * 9}%` }} />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-4 text-center text-sm text-ink-500">Belum ada penjualan pada periode ini.</p>
      ) : (
        <ol className={rankListClass}>
          {items.slice(0, 10).map((item, i) => (
            <li key={item.id} className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="w-5 text-xs font-bold text-ink-500">{i + 1}</span>
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink-900">{item.name}</p>
                <p className="text-xs text-ink-500">{item.units} unit</p>
                <p className="text-sm font-bold text-ink-900">{compactRupiah(item.revenue)}</p>
              </div>
              <div className="ml-7 h-2 rounded-full bg-ink-100">
                <div
                  className={cn("h-full rounded-full", i === 0 ? "bg-brand-600" : "bg-brand-200")}
                  style={{ width: `${Math.max(2, (valueOf(item) / top) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function RankCharts({
  products,
  categories,
  loading,
}: {
  products: RankItem[];
  categories: RankItem[];
  loading: boolean;
}) {
  return (
    <>
      <RankChart
        title="10 produk terlaris"
        hint="Diurutkan berdasarkan jumlah unit terjual"
        items={products}
        valueOf={(i) => i.units}
        loading={loading}
        className="mx-3 lg:hidden"
      />
      <RankChart
        title="10 kategori terlaris"
        hint="Diurutkan berdasarkan nilai penjualan"
        items={categories}
        valueOf={(i) => i.revenue}
        loading={loading}
        className="m-3 lg:hidden"
      />
    </>
  );
}

export function SalesReport() {
  const [today] = useState(jakartaToday);
  const [mode, setMode] = useState<ReportMode>("bulanan");
  const [month, setMonth] = useState(() => format(today, "yyyy-MM"));
  const [rangeFrom, setRangeFrom] = useState(() => format(subDays(today, 29), "yyyy-MM-dd"));
  const [rangeTo, setRangeTo] = useState(() => format(today, "yyyy-MM-dd"));
  const [exportOpen, setExportOpen] = useState(false);
  const trpc = useTRPC();

  const resolved = resolvePeriod({
    mode: mode === "rentang" ? "rentang" : "harian",
    month,
    year: today.getFullYear(),
    rangeFrom,
    rangeTo,
  });
  const period = "error" in resolved ? null : resolved;
  const prev = period ? previous(period, mode) : null;
  // Batas hari dikirim sebagai jam WIB, sama dengan pengelompokan di server.
  const query = {
    from: jakartaDayStart(toYmd(period?.from ?? today)),
    to: jakartaDayStart(toYmd(period?.to ?? today)),
  };

  const sales = useQuery(
    trpc.admin.finance.sales.queryOptions(
      { ...query, groupBy: "day" },
      { enabled: Boolean(period) },
    ),
  );
  const prevSales = useQuery(
    trpc.admin.finance.sales.queryOptions(
      {
        from: jakartaDayStart(toYmd(prev?.from ?? today)),
        to: jakartaDayStart(toYmd(prev?.to ?? today)),
        groupBy: "day",
      },
      { enabled: Boolean(prev) },
    ),
  );
  const breakdown = useQuery(
    trpc.admin.finance.breakdown.queryOptions(query, { enabled: Boolean(period) }),
  );

  const rows = period && sales.data ? fillRows(period, sales.data.rows) : [];
  const { unit, bars } = toBars(rows, mode);
  const todayKey = toYmd(today);
  const max = Math.max(1, ...bars.map((b) => b.total));
  const peak = bars.reduce((best, b, i) => (b.total > (bars[best]?.total ?? 0) ? i : best), 0);
  const running = bars.findIndex((b) => b.from <= todayKey && todayKey <= b.to);
  const latest = running === -1 ? bars.length - 1 : running;
  const labelStep = unit === "bulan" ? 1 : Math.ceil(bars.length / 8);
  const total = sales.data?.total ?? 0;
  const count = sales.data?.transactions ?? 0;
  const prevTotal = prevSales.data?.total ?? 0;
  const delta = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null;

  const deltaText =
    delta === null
      ? "Belum ada pembanding"
      : `${delta >= 0 ? "+" : ""}${delta}% dari ${mode === "rentang" ? "periode" : "bulan"} lalu`;
  const average = `Rata-rata ${count > 0 ? compactRupiah(Math.round(total / count)) : "Rp0"}`;
  const products = (breakdown.data?.byProduct ?? []).map((p) => ({
    id: String(p.id),
    name: p.name,
    units: p.units,
    revenue: p.revenue,
  }));
  const categories = (breakdown.data?.byCategory ?? []).map((c) => ({
    id: String(c.id),
    name: c.name,
    units: c.units,
    revenue: c.revenue,
  }));
  const chartTitle = `Penjualan per ${unit}`;

  function doCsv() {
    if (!period || !sales.data) return;
    const data = fillRows(period, sales.data.rows);
    downloadCsv(
      `laporan-penjualan-${format(period.from, "yyyyMMdd")}.csv`,
      toCsv([
        ["Periode", "Tanggal", "Total penjualan (Rp)", "Jumlah transaksi"],
        ...data.map((r) => [longLabel(r, "day"), r.period, r.total, r.transactions]),
        ["Total", "", sales.data.total, sales.data.transactions],
      ]),
    );
  }

  function doXlsx() {
    if (!period || !sales.data) return;
    const data = fillRows(period, sales.data.rows);
    downloadBlob(
      `laporan-penjualan-${format(period.from, "yyyyMMdd")}.xlsx`,
      buildXlsx("Penjualan", [
        ["Periode", "Tanggal", "Total penjualan (Rp)", "Jumlah transaksi"],
        ...data.map((r) => [longLabel(r, "day"), r.period, r.total, r.transactions]),
        ["Total", "", sales.data.total, sales.data.transactions],
      ]),
    );
  }

  const exports = [
    { icon: FileTextIcon, title: "Unduh PDF", hint: "Siap cetak dan dibagikan", run: () => window.print() },
    { icon: FileSpreadsheetIcon, title: "Unduh Excel (.xlsx)", hint: "Untuk diolah lebih lanjut", run: doXlsx },
    { icon: DownloadIcon, title: "Unduh CSV", hint: "Data mentah transaksi", run: doCsv },
  ];

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Laporan penjualan"
        right={
          <AdminHeaderAction label="Ekspor" onClick={() => setExportOpen(true)}>
            <DownloadIcon className="size-6" strokeWidth={1.8} />
          </AdminHeaderAction>
        }
        desktopActions={
          <>
            <MButton
              variant="outline"
              className={adminTopActionClass}
              disabled={!period || !sales.data || !breakdown.data}
              onClick={() => window.print()}
            >
              <FileTextIcon className="size-[18px]" strokeWidth={2} />
              PDF
            </MButton>
            <MButton className={adminTopActionClass} disabled={!period || !sales.data} onClick={doXlsx}>
              <DownloadIcon className="size-[18px]" strokeWidth={2} />
              Excel
            </MButton>
            <MButton className={adminTopActionClass} disabled={!period || !sales.data} onClick={doCsv}>
              <DownloadIcon className="size-[18px]" strokeWidth={2} />
              CSV
            </MButton>
          </>
        }
      />
      <div className={cn("flex flex-1 flex-col print:hidden", adminContentClass)}>
        <div className="lg:flex lg:items-center lg:gap-3.5">
          <div role="radiogroup" aria-label="Jenis periode" className="m-3 flex rounded-[10px] bg-ink-100 p-[3px] lg:m-0 lg:w-[308px] lg:border lg:border-ink-200 lg:bg-white">
            {MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={mode === m.value}
                onClick={() => setMode(m.value)}
                className={cn(
                  "h-10 flex-1 rounded-lg text-sm font-bold lg:h-[38px]",
                  mode === m.value ? "bg-white text-brand-700 shadow-[0_1px_4px_rgba(10,40,70,.15)] lg:bg-brand-600 lg:text-white lg:shadow-none" : "text-ink-500",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === "rentang" ? (
            <div className="mx-3 grid grid-cols-2 gap-2 lg:hidden">
              {(
                [
                  ["Dari tanggal", rangeFrom, setRangeFrom, undefined, rangeTo],
                  ["Sampai tanggal", rangeTo, setRangeTo, rangeFrom, undefined],
                ] as const
              ).map(([label, value, set, min, maxDate]) => (
                <input
                  key={label}
                  type="date"
                  aria-label={label}
                  value={value}
                  min={min}
                  max={maxDate}
                  onChange={(e) => set(e.target.value)}
                  className="h-12 rounded-[10px] border-[1.5px] border-ink-200 bg-white px-3 text-sm font-bold text-ink-900"
                />
              ))}
            </div>
          ) : (
            <label className="relative mx-3 flex h-12 items-center gap-2.5 rounded-[10px] border-[1.5px] border-ink-200 bg-white px-3 lg:hidden">
              <CalendarIcon className="size-5 text-brand-600" strokeWidth={1.8} />
              <span className="flex-1 text-[15px] font-bold text-ink-900">
                {period ? format(period.from, "MMMM yyyy", { locale: localeId }) : "Pilih bulan"}
              </span>
              <ChevronRightIcon className="size-[18px] rotate-90 text-ink-500" />
              <input
                type="month"
                aria-label="Bulan"
                value={month}
                onChange={(e) => e.target.value && setMonth(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          )}
          <div className="hidden lg:block">
            {mode === "rentang" ? (
              <DateRangePicker
                prominent
                value={{ from: rangeFrom, to: rangeTo }}
                onChange={(range) => {
                  setRangeFrom(range.from);
                  setRangeTo(range.to);
                }}
              />
            ) : (
              <MonthPicker value={month} onChange={setMonth} />
            )}
          </div>
        </div>

        {"error" in resolved ? (
          <p className="m-3 rounded-[10px] border lg:m-0 border-warning-border bg-warning-soft px-4 py-3 text-sm font-medium text-warning">
            {resolved.error}
          </p>
        ) : sales.isError ? (
          <ErrorState description={sales.error.message} onRetry={() => sales.refetch()} />
        ) : sales.isPending ? (
          <ReportSkeleton mode={mode} />
        ) : (
          <>
            <ReportKpis
              falling={delta !== null && delta < 0}
              total={compactRupiah(total)}
              delta={prevSales.isPending ? kpiNote : deltaText}
              count={count}
              average={average}
              sold={breakdown.data ? breakdown.data.sold.units : breakdown.isError ? "-" : kpiValue}
              soldHint={
                breakdown.data
                  ? `${breakdown.data.sold.products} jenis produk`
                  : breakdown.isError
                    ? "Gagal dimuat"
                    : kpiNote
              }
            />

            <div className={chartRowClass}>
              <section className={chartPanelClass}>
                <h2 className={chartTitleClass}>{chartTitle}</h2>
                <div
                  className={cn(
                    "flex items-end lg:pt-2.5",
                    mode === "bulanan" ? "gap-2" : "gap-0.5",
                    bars.length <= 7 ? "lg:gap-4" : bars.length <= 14 ? "lg:gap-2" : "lg:gap-[3px]",
                  )}
                >
                  {bars.map((b, i) => (
                    <div key={b.from} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                      <p
                        className={cn(
                          "hidden text-[11px] leading-[1.35] font-medium whitespace-nowrap text-ink-500 lg:block",
                          bars.length > 7 && i !== peak && "invisible",
                          bars.length > 7 && bars.length <= 12 && "min-[1400px]:visible",
                        )}
                      >
                        {compactRupiah(b.total)}
                      </p>
                      <div
                        className="flex h-[130px] w-full items-end lg:h-[220px]"
                        title={`${rangeLabel(b.from, b.to)}: ${formatRupiah(b.total)}`}
                      >
                        <div
                          className={cn(
                            "w-full rounded-t-md",
                            bars.length <= 14 && "lg:rounded-t-lg",
                            i === peak && b.total > 0 ? "bg-brand-600" : "bg-brand-200",
                            i === latest ? "lg:bg-brand-600" : "lg:bg-brand-200",
                          )}
                          style={{ height: `${Math.max(2, (b.total / max) * 100)}%` }}
                        />
                      </div>
                      {mode === "bulanan" || bars.length <= 10 ? (
                        <p className="text-[11px] font-medium text-ink-500 lg:hidden">{b.label}</p>
                      ) : null}
                      <p className="hidden h-4 text-xs leading-[1.35] font-medium whitespace-nowrap text-ink-500 lg:block">
                        {i % labelStep === 0 ? b.longLabel : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className={topProductsClass}>
                <h2 className={topProductsTitleClass}>Produk terlaris</h2>
                {breakdown.isError ? (
                  <ErrorState description={breakdown.error.message} onRetry={() => breakdown.refetch()} />
                ) : breakdown.isPending ? (
                  <TopProductsSkeleton />
                ) : products.length === 0 ? (
                  <p className="py-10 text-center text-sm text-ink-500">Belum ada penjualan pada periode ini.</p>
                ) : (
                  <ol>
                    {products.slice(0, 5).map((item) => (
                      <li key={item.id} className={topProductRowClass}>
                        <span className="line-clamp-2 min-w-0 flex-1 text-sm font-medium text-ink-900" title={item.name}>
                          {item.name}
                        </span>
                        <span className="w-[50px] shrink-0 text-right text-[13px] text-ink-500">
                          {item.units}
                          <span className="sr-only"> unit</span>
                        </span>
                        <span className="w-[72px] shrink-0 text-right text-sm xl:w-[100px] font-bold text-ink-900">
                          {compactRupiah(item.revenue)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>

            <RankCharts products={products} categories={categories} loading={breakdown.isPending} />
          </>
        )}
      </div>

      {period && sales.data ? (
        <ReportPrint
          caption={period.caption}
          today={today}
          unit={unit}
          bars={bars}
          total={total}
          transactions={count}
          deltaText={deltaText}
          sold={breakdown.data?.sold}
          products={products}
          categories={categories}
        />
      ) : null}

      <SheetRoot open={exportOpen} onOpenChange={setExportOpen}>
        <BottomSheet title="Ekspor laporan">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4">
            <p className="flex-1 text-[17px] font-bold text-ink-900">Ekspor laporan</p>
            <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500">
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="flex flex-col px-4 pb-6">
            {exports.map(({ icon: Icon, title, hint, run }) => (
              <button
                key={title}
                type="button"
                disabled={!sales.data}
                onClick={() => {
                  setExportOpen(false);
                  setTimeout(run, 150);
                }}
                className="flex items-center gap-3 border-b border-ink-200 py-2 text-left last:border-b-0 disabled:opacity-50"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-100">
                  <Icon className="size-6 text-brand-600" strokeWidth={1.8} />
                </span>
                <span className="flex flex-1 flex-col gap-px">
                  <span className="text-[15px] font-bold text-ink-900">{title}</span>
                  <span className="text-xs text-ink-500">{hint}</span>
                </span>
                <ChevronRightIcon className="size-[18px] text-ink-500" />
              </button>
            ))}
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
