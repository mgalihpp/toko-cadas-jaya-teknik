"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { endOfMonth, format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  BanknoteIcon,
  DownloadIcon,
  LandmarkIcon,
  ReceiptTextIcon,
  SlidersHorizontalIcon,
  WalletIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  AdminCell,
  AdminRow,
  AdminTable,
  adminContentClass,
  adminTopActionClass,
  KpiCard,
  panelClass,
} from "@/components/desktop/admin-ui";
import { DesktopPagination, DesktopPaginationSkeleton } from "@/components/desktop/pagination";
import { DesktopSelect } from "@/components/desktop/select";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { PAYMENT_STATUS_LABEL } from "../../admin-orders/labels";
import type { PaymentStatus } from "../../admin-orders/types";
import { compactRupiah } from "../../admin-reports/compact-rupiah";
import { DateRangePicker, monthToDate, type DateRangeValue } from "../../admin-reports/components/period-pickers";
import { jakartaDayEnd, jakartaDayStart, jakartaToday, parseYmd, rangeLabel, toYmd } from "../../admin-reports/jakarta";
import { buildXlsx, downloadBlob } from "../../admin-reports/xlsx";

type Method = "semua" | "transfer" | "tunai";
type Status = "semua" | PaymentStatus;

const METHODS: { value: Method; label: string }[] = [
  { value: "semua", label: "Semua metode" },
  { value: "transfer", label: "Transfer" },
  { value: "tunai", label: "Tunai" },
];
const STATUSES: { value: Status; label: string }[] = [
  { value: "semua", label: "Semua status" },
  { value: "menunggu", label: PAYMENT_STATUS_LABEL.menunggu },
  { value: "diterima", label: PAYMENT_STATUS_LABEL.diterima },
  { value: "ditolak", label: PAYMENT_STATUS_LABEL.ditolak },
];

const PAGE_SIZE = 20;

const CHIPS = [
  { value: "semua", label: "Semua" },
  { value: "transfer", label: "Transfer" },
  { value: "tunai", label: "Tunai" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
] as const;

const STATUS_TONE: Record<PaymentStatus, string> = {
  menunggu: "bg-warning-soft text-warning",
  diterima: "bg-success-soft text-success",
  ditolak: "bg-error-soft text-error",
};

const stamp = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const exportStamp = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  dateStyle: "short",
  timeStyle: "short",
});

const methodLabel = (method: "transfer" | "tunai") => (method === "transfer" ? "Transfer" : "Tunai");
const stampLabel = (date: Date) => stamp.format(new Date(date)).replace(":", ".");

/** "Desember 2026" kalau rentangnya bulan itu sampai akhir atau sampai hari ini, selain itu tulis rentangnya. */
function periodName({ from, to }: DateRangeValue) {
  const start = parseYmd(from);
  if (!start || !to) return rangeLabel(from, to);
  const wholeMonth = from.endsWith("-01") && (to === toYmd(endOfMonth(start)) || to === toYmd(jakartaToday()));
  return wholeMonth && from.slice(0, 7) === to.slice(0, 7)
    ? format(start, "MMMM yyyy", { locale: localeId })
    : rangeLabel(from, to);
}

type Filters = { method?: string; status?: string; from?: Date; to?: Date };
const filterKey = (f?: Filters) => JSON.stringify([f?.method, f?.status, f?.from, f?.to]);

function StatusPill({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-[3px] text-[11px] leading-[1.2] font-bold whitespace-nowrap",
        STATUS_TONE[status],
      )}
    >
      {PAYMENT_STATUS_LABEL[status]}
    </span>
  );
}

const COLUMNS = "minmax(165px,1fr) 1fr 1.4fr 1.2fr 1fr";
const HEAD = ["Pesanan", "Metode", "Tanggal", "Nominal", "Status"];
const phoneItemClass = "border-b border-ink-200 bg-white";
const phoneRowClass = "flex items-center gap-2.5 p-3";

const kpiValue = <SkeletonText bar="w-20" />;
const kpiHint = <SkeletonText bar="w-28" />;

function TransactionsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Memuat transaksi</span>
      <AdminTable label="Memuat transaksi" columns={COLUMNS} head={HEAD}>
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
          <AdminRow key={i}>
            <AdminCell>
              <SkeletonText bar="w-36" />
            </AdminCell>
            <AdminCell className="flex items-center gap-2">
              <Skeleton className="size-[18px] shrink-0" />
              <SkeletonText className="flex-1" bar="w-14" />
            </AdminCell>
            <AdminCell>
              <SkeletonText bar="w-28" />
            </AdminCell>
            <AdminCell>
              <SkeletonText bar="w-24" />
            </AdminCell>
            <AdminCell>
              <Skeleton className="h-[19px] w-16" />
            </AdminCell>
          </AdminRow>
        ))}
      </AdminTable>
      <div className="lg:hidden">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className={cn(phoneItemClass, phoneRowClass)}>
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <SkeletonText className="text-sm" bar="w-36" />
              <SkeletonText className="text-xs" bar="w-32" />
            </div>
            <div className="flex flex-col items-end gap-[3px]">
              <SkeletonText className="text-sm" bar="w-20" />
              <Skeleton className="h-[19px] w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const isReversed = ({ from, to }: DateRangeValue) => Boolean(from && to && from > to);

export function TransactionList() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const isDesktop = useIsDesktop();
  const [method, setMethod] = useState<Method>("semua");
  const [status, setStatus] = useState<Status>("semua");
  const [pickedRange, setPickedRange] = useState<DateRangeValue | null>(null);
  const [draftRange, setDraftRange] = useState<DateRangeValue | null>(null);
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Sebelum dipilih: desktop membuka bulan berjalan, HP menampilkan semua tanggal.
  const range = pickedRange ?? (isDesktop ? monthToDate() : { from: "", to: "" });
  const filters = {
    method: method === "semua" ? undefined : method,
    status: status === "semua" ? undefined : status,
    from: range.from ? jakartaDayStart(range.from) : undefined,
    to: range.to ? jakartaDayEnd(range.to) : undefined,
  };
  const list = useQuery(
    trpc.admin.finance.transactions.queryOptions(
      { ...filters, ...(isDesktop ? { page, pageSize: PAGE_SIZE } : { pageSize: 100 }) },
      {
        // Data lama hanya ditahan saat pindah halaman. Kalau filternya berganti, angka lama jadi menyesatkan.
        placeholderData: (previous, previousQuery) =>
          previousQuery && filterKey(previousQuery.queryKey[1]?.input as Filters | undefined) === filterKey(filters) ? previous : undefined,
      },
    ),
  );
  const summary = list.data?.summary;
  const total = summary?.total ?? 0;
  const transferShare = total > 0 ? Math.round(((summary?.transfer ?? 0) / total) * 100) : 0;
  const cashShare = total > 0 ? 100 - transferShare : 0;
  const dateActive = Boolean(range.from || range.to);
  const sheetRange = draftRange ?? range;
  const sheetReversed = isReversed(sheetRange);

  function filterBy(change: () => void) {
    change();
    setPage(1);
  }

  function setFilterSheet(open: boolean) {
    setFilterOpen(open);
    setDraftRange(null);
  }

  function pickSheetRange(next: DateRangeValue) {
    setDraftRange(next);
    if (!isReversed(next)) filterBy(() => setPickedRange(next));
  }

  function pickChip(value: (typeof CHIPS)[number]["value"]) {
    filterBy(() => {
      setMethod(value === "transfer" || value === "tunai" ? value : "semua");
      setStatus(value === "diterima" || value === "ditolak" ? value : "semua");
    });
  }

  function isChipActive(value: (typeof CHIPS)[number]["value"]) {
    return value === "semua" ? method === "semua" && status === "semua" : value === method || value === status;
  }

  async function exportRows() {
    setExporting(true);
    try {
      const load = (n: number) =>
        queryClient.fetchQuery(
          trpc.admin.finance.transactions.queryOptions({ ...filters, page: n, pageSize: 100 }, { staleTime: 0 }),
        );
      const first = await load(1);
      const items = new Map(first.items.map((t) => [t.id, t]));
      for (let n = 2; n <= first.pageCount; n++) for (const t of (await load(n)).items) items.set(t.id, t);
      if (items.size === 0) {
        toast.info("Tidak ada transaksi untuk diekspor.");
        return;
      }
      const suffix = range.from || range.to ? `${range.from || "awal"}-sampai-${range.to || "kini"}` : "semua";
      downloadBlob(
        `transaksi-${suffix}.xlsx`,
        buildXlsx("Transaksi", [
          [
            "Pesanan",
            "Pelanggan",
            "Metode",
            "Tanggal (WIB)",
            "Nominal (Rp)",
            "Status",
            "Dikonfirmasi (WIB)",
            "Dikonfirmasi oleh",
            "Catatan",
          ],
          ...[...items.values()].map((t) => [
            t.orderCode,
            t.customerName,
            methodLabel(t.method),
            exportStamp.format(new Date(t.createdAt)),
            t.amount,
            PAYMENT_STATUS_LABEL[t.status],
            t.confirmedAt ? exportStamp.format(new Date(t.confirmedAt)) : "",
            t.confirmedByName ?? "",
            t.ownerNote ?? "",
          ]),
        ]),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ekspor gagal. Coba lagi.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Transaksi"
        right={
          <AdminHeaderAction label="Filter" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontalIcon className="size-6" strokeWidth={1.8} />
            {dateActive ? <span className="absolute top-2 right-2 size-2.5 rounded-full bg-accent-yellow" /> : null}
          </AdminHeaderAction>
        }
        desktopActions={
          <MButton
            variant="outline"
            className={adminTopActionClass}
            loading={exporting}
            disabled={!list.data || total === 0}
            onClick={exportRows}
          >
            {exporting ? null : <DownloadIcon className="size-[18px]" strokeWidth={2} />}
            Ekspor
          </MButton>
        }
      />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div className="hidden grid-cols-2 gap-4 lg:grid xl:grid-cols-4">
          {summary || list.isPending ? (
            <>
              <KpiCard
                icon={BanknoteIcon}
                tone="green"
                label="Total diterima"
                value={summary ? compactRupiah(summary.received) : kpiValue}
                hint={periodName(range)}
              />
              <KpiCard
                icon={ReceiptTextIcon}
                tone="blue"
                label="Transaksi"
                value={summary ? total : kpiValue}
                hint={summary ? `Rata-rata ${compactRupiah(summary.average)}` : kpiHint}
              />
              <KpiCard
                icon={LandmarkIcon}
                tone="blue"
                label="Via transfer"
                value={summary ? summary.transfer : kpiValue}
                hint={summary ? `${transferShare}% transaksi` : kpiHint}
              />
              <KpiCard
                icon={BanknoteIcon}
                tone="yellow"
                label="Via tunai"
                value={summary ? summary.cash : kpiValue}
                hint={summary ? `${cashShare}% transaksi` : kpiHint}
              />
            </>
          ) : null}
        </div>
        <div className="hidden items-center gap-2.5 lg:flex">
          <DesktopSelect
            label="Metode"
            value={method}
            options={METHODS}
            onChange={(value) => filterBy(() => setMethod(value))}
            className="min-w-[150px]"
          />
          <DesktopSelect
            label="Status"
            value={status}
            options={STATUSES}
            onChange={(value) => filterBy(() => setStatus(value))}
            className="min-w-[150px]"
          />
          <DateRangePicker allowAll value={range} onChange={(value) => filterBy(() => setPickedRange(value))} />
        </div>

        <div className="grid grid-cols-2 gap-2.5 bg-white p-3 lg:hidden">
          <div className="flex flex-col gap-0.5 rounded-[10px] bg-success-soft px-3 py-2.5">
            <p className="text-xs text-ink-500">Total diterima</p>
            <p className="text-xl font-bold text-success">
              {list.isPending ? <SkeletonText bar="w-24" /> : compactRupiah(summary?.received ?? 0)}
            </p>
          </div>
          <div className="flex flex-col gap-0.5 rounded-[10px] bg-brand-100 px-3 py-2.5">
            <p className="text-xs text-ink-500">Transaksi</p>
            <p className="text-xl font-bold text-brand-700">
              {list.isPending ? <SkeletonText bar="w-10" /> : total}
            </p>
          </div>
        </div>
        <div className="cjt-no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-200 bg-white px-3 pb-2.5 lg:hidden">
          {CHIPS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={isChipActive(c.value)}
              onClick={() => pickChip(c.value)}
              className={cn(
                "inline-flex h-[34px] shrink-0 items-center rounded-[17px] border-[1.5px] px-3.5 text-[13px] font-bold",
                isChipActive(c.value) ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-900",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        {list.isPending ? (
          <>
            <TransactionsSkeleton />
            <DesktopPaginationSkeleton />
          </>
        ) : list.isError ? (
          <div className={panelClass}>
            <ErrorState description={list.error.message} onRetry={() => list.refetch()} />
          </div>
        ) : list.data.items.length === 0 ? (
          <div className={panelClass}>
            <EmptyState
              icon={WalletIcon}
              title="Belum ada transaksi"
              description={
                isDesktop
                  ? "Tidak ada pembayaran yang cocok dengan pilihan ini. Coba ubah metode, status, atau tanggalnya."
                  : "Pembayaran yang masuk akan tercatat di sini."
              }
            />
          </div>
        ) : (
          <>
            <AdminTable
              label="Daftar transaksi"
              columns={COLUMNS}
              head={HEAD}
            >
              {list.data.items.map((t) => (
                <AdminRow key={t.id} className={cn("relative hover:bg-ink-50", list.isPlaceholderData && "opacity-60")}>
                  <AdminCell className="truncate font-bold">
                    <Link
                      href={`/admin/pesanan/${t.orderCode}`}
                      title={t.orderCode}
                      className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-600"
                    >
                      {t.orderCode}
                    </Link>
                  </AdminCell>
                  <AdminCell className="flex items-center gap-2">
                    {t.method === "transfer" ? (
                      <LandmarkIcon className="size-[18px] shrink-0 text-brand-600" strokeWidth={1.8} />
                    ) : (
                      <BanknoteIcon className="size-[18px] shrink-0 text-brand-600" strokeWidth={1.8} />
                    )}
                    {methodLabel(t.method)}
                  </AdminCell>
                  <AdminCell className="text-ink-500">{stampLabel(t.createdAt)}</AdminCell>
                  <AdminCell className="font-bold">{formatRupiah(t.amount)}</AdminCell>
                  <AdminCell className="flex">
                    <StatusPill status={t.status} />
                  </AdminCell>
                </AdminRow>
              ))}
            </AdminTable>
            <DesktopPagination page={page} pageCount={list.data.pageCount} onPageChange={setPage} />
            <ul className="lg:hidden">
              {list.data.items.map((t) => (
                <li key={t.id} className={phoneItemClass}>
                  <Link href={`/admin/pesanan/${t.orderCode}`} className={phoneRowClass}>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100">
                      {t.method === "transfer" ? (
                        <LandmarkIcon className="size-5 text-brand-600" strokeWidth={1.8} />
                      ) : (
                        <BanknoteIcon className="size-5 text-brand-600" strokeWidth={1.8} />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <p className="text-sm font-bold text-ink-900">{t.orderCode}</p>
                      <p className="text-xs text-ink-500">
                        {methodLabel(t.method)} · {stampLabel(t.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-[3px]">
                      <p className="text-sm font-bold text-ink-900">{formatRupiah(t.amount)}</p>
                      <StatusPill status={t.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <SheetRoot open={filterOpen} onOpenChange={setFilterSheet}>
        <BottomSheet title="Filter transaksi">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4">
            <p className="flex-1 text-[17px] font-bold text-ink-900">Filter tanggal</p>
            <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500">
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="grid grid-cols-2 gap-2.5 px-4 py-1">
            {(
              [
                ["Dari tanggal", "from"],
                ["Sampai tanggal", "to"],
              ] as const
            ).map(([label, key]) => (
              <label key={label} className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-900">
                {label}
                <input
                  type="date"
                  value={sheetRange[key]}
                  aria-invalid={sheetReversed}
                  onChange={(e) => pickSheetRange({ ...sheetRange, [key]: e.target.value })}
                  className="h-12 rounded-[10px] border-[1.5px] border-ink-200 px-3 text-sm font-normal"
                />
              </label>
            ))}
            {sheetReversed ? (
              <p role="alert" className="col-span-2 text-xs font-medium text-error">
                Tanggal awal tidak boleh setelah tanggal akhir
              </p>
            ) : null}
          </div>
          <div className="flex gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px]">
            <MButton
              variant="outline"
              size="lg"
              className="w-[110px]"
              onClick={() => {
                setDraftRange(null);
                filterBy(() => setPickedRange(null));
              }}
            >
              Reset
            </MButton>
            <MButton size="lg" block disabled={sheetReversed} onClick={() => setFilterSheet(false)}>
              Terapkan
            </MButton>
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
