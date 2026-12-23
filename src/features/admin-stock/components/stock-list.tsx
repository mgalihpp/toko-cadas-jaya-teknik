"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, DownloadIcon, MinusIcon, PackageIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AdminCell,
  AdminRow,
  AdminTable,
  adminContentClass,
  adminTopActionClass,
  panelClass,
} from "@/components/desktop/admin-ui";
import { DesktopPagination } from "@/components/desktop/pagination";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton, mButtonClass } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { useSwipe } from "@/components/mobile/use-swipe";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductBadge } from "@/features/catalog";
import { ProductThumb } from "@/features/cart";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { downloadCsv, fetchAllPages } from "../../admin-orders/csv";
import { LOW_STOCK } from "../schemas";

type Tab = "semua" | "menipis" | "riwayat";
const TABS: { value: Tab; label: string }[] = [
  { value: "semua", label: "Semua stok" },
  { value: "menipis", label: "Menipis" },
  { value: "riwayat", label: "Riwayat perubahan" },
];

/** Di HP semua baris digulir sekaligus, di desktop dibagi per halaman. */
const PHONE_PAGE_SIZE = 100;
const DESKTOP_PAGE_SIZE = 10;

const STOCK_COLUMNS = "3fr 90px 80px 90px 90px 120px";
const HISTORY_COLUMNS = "2.4fr 2fr 100px 120px 150px";

const REASON_LABEL = { penyesuaian: "Penyesuaian", kunci: "Dikunci pesanan", lepas: "Dilepas", terjual: "Terjual" } as const;

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-ink-50 px-2.5 py-2">
      <p className="text-[11px] font-medium text-ink-500">{label}</p>
      <p className={cn("text-lg font-bold text-ink-900", tone)}>{value}</p>
    </div>
  );
}

const availableTone = (available: number) => (available <= 0 ? "text-error" : "text-success");
const signed = (change: number) => (change > 0 ? `+${change}` : String(change));

function ChangeBadge({ change }: { change: number }) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-[3px] text-xs font-bold",
        change >= 0 ? "bg-success-soft text-success" : "bg-error-soft text-error",
      )}
    >
      {signed(change)}
    </span>
  );
}

/** Tab dan halaman disimpan di alamat, supaya tetap di tempat yang sama setelah stok diatur. */
function useStockPlace() {
  const params = useSearchParams();
  const tab = TABS.find((t) => t.value === params.get("tab"))?.value ?? "semua";
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1);
  const query = (nextTab: Tab, nextPage: number) => {
    const next = new URLSearchParams();
    if (nextTab !== "semua") next.set("tab", nextTab);
    if (nextPage > 1) next.set("page", String(nextPage));
    const text = next.toString();
    return text ? `?${text}` : "";
  };
  return {
    tab,
    page,
    query: query(tab, page),
    go: (nextTab: Tab, nextPage = 1) =>
      window.history.replaceState(null, "", window.location.pathname + query(nextTab, nextPage)),
  };
}

export function StockList({ adjustId }: { adjustId?: string }) {
  return (
    <Suspense>
      <StockScreen adjustId={adjustId} />
    </Suspense>
  );
}

function StockScreen({ adjustId }: { adjustId?: string }) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isDesktop = useIsDesktop();
  const { tab, page, query, go } = useStockPlace();
  const [visit, setVisit] = useState(0);
  const index = TABS.findIndex((t) => t.value === tab);
  const swipe = useSwipe<HTMLDivElement>({
    onLeft: () => TABS[index + 1] && go(TABS[index + 1].value),
    onRight: () => TABS[index - 1] && go(TABS[index - 1].value),
  });

  const paging = isDesktop ? { page, pageSize: DESKTOP_PAGE_SIZE } : { page: 1, pageSize: PHONE_PAGE_SIZE };
  const filter = { lowStockOnly: tab === "menipis", lowStockThreshold: LOW_STOCK };
  const stock = useQuery(
    trpc.admin.stock.list.queryOptions(
      { ...filter, ...paging },
      {
        enabled: tab !== "riwayat",
        // Saat pindah halaman baris lama tetap tampil. Saat pindah tab tidak, karena isinya beda.
        placeholderData: (previous, last) => {
          const input = last?.queryKey[1]?.input as { lowStockOnly?: boolean } | undefined;
          return input?.lowStockOnly === filter.lowStockOnly ? previous : undefined;
        },
      },
    ),
  );
  const history = useQuery(
    trpc.admin.stock.recentLogs.queryOptions(paging, {
      enabled: tab === "riwayat",
      placeholderData: (previous) => previous,
    }),
  );
  const pageCount = (tab === "riwayat" ? history.data : stock.data)?.pageCount ?? 0;

  // Halaman terakhir bisa hilang setelah stok diatur (misalnya di tab Menipis).
  useEffect(() => {
    if (isDesktop && pageCount > 0 && page > pageCount) go(tab, pageCount);
  });

  // Next menyimpan state halaman yang ditinggalkan, jadi isian form stok dikosongkan saat pergi.
  useEffect(() => () => setVisit((n) => n + 1), []);

  const exporting = useMutation({
    mutationFn: async () => {
      if (tab === "riwayat") {
        const logs = await fetchAllPages((p) =>
          queryClient.fetchQuery(trpc.admin.stock.recentLogs.queryOptions({ page: p, pageSize: 100 })),
        );
        downloadCsv(
          "riwayat-stok.csv",
          ["Waktu", "Produk", "Perubahan", "Alasan", "Catatan", "Oleh"],
          logs.map((l) => [
            formatDateTime(l.createdAt),
            l.productName,
            l.change,
            REASON_LABEL[l.reason],
            l.note,
            l.actorName ?? "Sistem",
          ]),
        );
        return;
      }
      const rows = await fetchAllPages((p) =>
        queryClient.fetchQuery(trpc.admin.stock.list.queryOptions({ ...filter, page: p, pageSize: 100 })),
      );
      downloadCsv(
        "stok.csv",
        ["Produk", "Kategori", "Kondisi", "Fisik", "Terkunci", "Tersedia"],
        rows.map((p) => [p.name, p.categoryName, p.condition, p.stockPhysical, p.stockLocked, p.available]),
      );
    },
    onError: (error) => toast.error(error.message),
  });

  // Produk yang diatur belum tentu ada di halaman tabel yang sedang tampil.
  const single = useQuery(
    trpc.admin.stock.list.queryOptions({ productId: adjustId, pageSize: 1 }, { enabled: Boolean(adjustId), retry: false }),
  );
  const target = single.data?.items[0] ?? stock.data?.items.find((p) => p.id === adjustId);
  const closeAdjust = () => router.push(`/admin/stok${query}`);

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Stok"
        right={
          <AdminHeaderAction label="Ekspor" onClick={() => exporting.mutate()}>
            <DownloadIcon className="size-6" strokeWidth={1.8} />
          </AdminHeaderAction>
        }
        desktopActions={
          <MButton
            variant="outline"
            className={adminTopActionClass}
            loading={exporting.isPending}
            onClick={() => exporting.mutate()}
          >
            {exporting.isPending ? null : <DownloadIcon className="size-[18px]" />}
            Ekspor
          </MButton>
        }
      />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div
            role="tablist"
            aria-label="Tampilan stok"
            className="cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white lg:shrink-0 lg:gap-7 lg:bg-transparent"
          >
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => go(t.value)}
              className={cn(
                "h-[46px] shrink-0 border-b-[3px] px-3.5 text-sm whitespace-nowrap lg:px-1",
                tab === t.value ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div ref={swipe} className="flex flex-1 flex-col lg:gap-5">
          {tab === "riwayat" ? (
            history.isPending ? (
              <ListSkeleton />
            ) : history.isError ? (
              <div className={panelClass}>
                <ErrorState description={history.error.message} onRetry={() => history.refetch()} />
              </div>
            ) : history.data.items.length === 0 ? (
              <div className={panelClass}>
                <EmptyState icon={PackageIcon} title="Belum ada riwayat" description="Riwayat perubahan stok akan muncul di sini." />
              </div>
            ) : (
              <>
                <ul className="lg:hidden">
                  {history.data.items.map((log) => (
                    <li key={log.id} className="flex items-center gap-3 border-b border-ink-200 bg-white p-3">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="truncate text-sm font-medium text-ink-900">{log.productName}</p>
                        <p className="text-xs text-ink-500">
                          {REASON_LABEL[log.reason]} · {log.actorName ?? "Sistem"} · {formatDateTime(log.createdAt)}
                        </p>
                        {log.note ? <p className="text-xs text-ink-500">{log.note}</p> : null}
                      </div>
                      <ChangeBadge change={log.change} />
                    </li>
                  ))}
                </ul>
                <AdminTable
                  label="Riwayat perubahan stok"
                  columns={HISTORY_COLUMNS}
                  head={["Produk", "Alasan", "Perubahan", "Oleh", "Waktu"]}
                >
                  {history.data.items.map((log) => (
                    <AdminRow key={log.id}>
                      <AdminCell className="line-clamp-2 font-medium">{log.productName}</AdminCell>
                      <AdminCell>
                        <p>{REASON_LABEL[log.reason]}</p>
                        {log.note ? <p className="line-clamp-2 text-xs text-ink-500">{log.note}</p> : null}
                      </AdminCell>
                      <AdminCell>
                        <ChangeBadge change={log.change} />
                      </AdminCell>
                      <AdminCell className="truncate text-ink-500">{log.actorName ?? "Sistem"}</AdminCell>
                      <AdminCell className="text-[13px] text-ink-500">{formatDateTime(log.createdAt)}</AdminCell>
                    </AdminRow>
                  ))}
                </AdminTable>
              </>
            )
          ) : stock.isPending ? (
            <ListSkeleton />
          ) : stock.isError ? (
            <div className={panelClass}>
              <ErrorState description={stock.error.message} onRetry={() => stock.refetch()} />
            </div>
          ) : stock.data.items.length === 0 ? (
            <div className={panelClass}>
              <EmptyState
                icon={PackageIcon}
                title={tab === "menipis" ? "Tidak ada stok menipis" : "Belum ada produk"}
                description={tab === "menipis" ? "Semua produk stoknya aman." : "Tambahkan produk dulu."}
              />
            </div>
          ) : (
            <>
              <ul className="lg:hidden">
                {stock.data.items.map((p) => (
                  <li key={p.id} className="flex flex-col gap-2.5 border-b border-ink-200 bg-white p-3">
                    <div className="flex items-center gap-2.5">
                      <ProductThumb src={p.thumbnailUrl} alt="" className="size-12" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="line-clamp-2 text-sm font-medium text-ink-900">{p.name}</p>
                        <div>
                          <ProductBadge kind={p.condition} />
                        </div>
                      </div>
                      <Link
                        href={`/admin/stok/${p.id}${query}`}
                        className="rounded-lg border-[1.5px] border-brand-600 px-3 py-[7px] text-[13px] font-bold text-brand-700"
                      >
                        Atur
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Stat label="Fisik" value={p.stockPhysical} />
                      <Stat label="Terkunci" value={p.stockLocked} tone="text-warning" />
                      <Stat label="Tersedia" value={p.available} tone={availableTone(p.available)} />
                    </div>
                  </li>
                ))}
              </ul>
              <AdminTable
                label={tab === "menipis" ? "Stok menipis" : "Semua stok"}
                columns={STOCK_COLUMNS}
                head={["Produk", "Kondisi", "Fisik", "Terkunci", "Tersedia", <span key="aksi" className="sr-only">Aksi</span>]}
              >
                {stock.data.items.map((p) => (
                  <AdminRow key={p.id}>
                    <AdminCell className="flex items-center gap-3">
                      <ProductThumb src={p.thumbnailUrl} alt="" className="size-[52px]" />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="line-clamp-2 font-medium xl:line-clamp-1" title={p.name}>
                          {p.name}
                        </p>
                        <p className="truncate text-xs text-ink-500">{p.categoryName}</p>
                      </div>
                    </AdminCell>
                    <AdminCell>
                      <ProductBadge kind={p.condition} />
                    </AdminCell>
                    <AdminCell className="text-[15px] font-bold">{p.stockPhysical}</AdminCell>
                    <AdminCell className="text-[15px] font-bold text-warning">{p.stockLocked}</AdminCell>
                    <AdminCell className={cn("text-[15px] font-bold", availableTone(p.available))}>{p.available}</AdminCell>
                    <AdminCell>
                      <Link
                        href={`/admin/stok/${p.id}${query}`}
                        scroll={false}
                        aria-label={`Atur stok ${p.name}`}
                        className={cn(mButtonClass({ variant: "outline", block: true }), "h-[38px] text-[13px]")}
                      >
                        Atur stok
                      </Link>
                    </AdminCell>
                  </AdminRow>
                ))}
              </AdminTable>
            </>
          )}
          <DesktopPagination page={page} pageCount={pageCount} onPageChange={(n) => go(tab, n)} />
        </div>
      </div>

      <SheetRoot open={Boolean(adjustId)} onOpenChange={(open) => !open && closeAdjust()}>
        <BottomSheet title="Atur stok" desktop="panel">
          {target ? (
            <AdjustForm key={`${target.id}-${target.stockPhysical}-${visit}`} product={target} onDone={closeAdjust} />
          ) : single.isPending ? (
            <ListSkeleton />
          ) : (
            <EmptyState
              icon={PackageIcon}
              title="Produk tidak ditemukan"
              description="Produk ini mungkin sudah dihapus."
              action={
                <MButton variant="secondary" onClick={closeAdjust}>
                  Kembali ke stok
                </MButton>
              }
            />
          )}
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}

function AdjustForm({
  product,
  onDone,
}: {
  product: { id: string; name: string; thumbnailUrl: string | null; stockPhysical: number; stockLocked: number; available: number };
  onDone: () => void;
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [value, setValue] = useState(product.stockPhysical);
  const [reason, setReason] = useState("");
  const adjust = useMutation(
    trpc.admin.stock.adjust.mutationOptions({
      onSuccess: async () => {
        toast.success("Stok diperbarui");
        await Promise.all([
          queryClient.invalidateQueries(trpc.admin.stock.pathFilter()),
          queryClient.invalidateQueries(trpc.admin.products.pathFilter()),
          queryClient.invalidateQueries(trpc.admin.finance.dashboard.pathFilter()),
          queryClient.invalidateQueries(trpc.catalog.pathFilter()),
        ]);
        onDone();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const tooLow = value < product.stockLocked;
  const unchanged = value === product.stockPhysical;
  const reasonValid = reason.trim().length >= 3;
  const canSave = !tooLow && !unchanged && reasonValid;
  const btn = "flex size-[34px] items-center justify-center text-brand-700 disabled:text-ink-300";

  return (
    <>
        <div className="flex h-12 shrink-0 items-center gap-1 pr-2 pl-4 lg:mt-4 lg:h-auto lg:pr-4">
          <p className="flex-1 text-[17px] font-bold text-ink-900 lg:text-xl">Atur stok</p>
          <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500">
            <XIcon className="size-6" strokeWidth={1.8} />
          </SheetClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-1 lg:gap-4 lg:py-4">
          <div className="flex items-center gap-3 lg:gap-3.5">
            <ProductThumb src={product.thumbnailUrl} alt="" className="size-14 lg:size-[72px] lg:rounded-[10px]" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="line-clamp-2 text-sm font-bold text-ink-900 lg:text-[15px]">{product.name}</p>
              <p className="text-xs text-ink-500">
                Fisik {product.stockPhysical} · Terkunci {product.stockLocked} · Tersedia {product.available}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <p className="flex-1 text-sm font-bold text-ink-900">Stok fisik baru</p>
            <div className="flex h-9 items-center overflow-hidden rounded-lg border-[1.5px] border-ink-200">
              <button type="button" aria-label="Kurangi" className={btn} disabled={value <= 0} onClick={() => setValue((v) => v - 1)}>
                <MinusIcon className="size-[18px]" strokeWidth={2} />
              </button>
              <span className="w-10 text-center text-[15px] font-bold text-ink-900 lg:w-7" aria-live="polite">
                {value}
              </span>
              <button type="button" aria-label="Tambah" className={btn} onClick={() => setValue((v) => v + 1)}>
                <PlusIcon className="size-[18px]" strokeWidth={2} />
              </button>
            </div>
          </div>
          {tooLow ? (
            <p className="text-xs font-medium text-error">Stok tidak boleh kurang dari {product.stockLocked}, karena sebanyak itu sedang dipesan pelanggan</p>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="stock-reason" className="text-[13px] font-medium text-ink-900">
              Alasan perubahan
            </label>
            <input
              id="stock-reason"
              value={reason}
              maxLength={120}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Barang masuk dari supplier"
              className="h-12 w-full rounded-[10px] border-2 border-brand-600 bg-white px-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-500"
            />
          </div>
          <p className="text-xs text-ink-500">Nama dan waktu setiap perubahan akan tercatat.</p>
          <ProductHistory productId={product.id} />
        </div>
        <div className="flex shrink-0 gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px] lg:border-t-0 lg:pb-4">
          <MButton variant="outline" size="lg" className="w-[110px] lg:w-[94px] lg:shrink-0" onClick={onDone}>
            Batal
          </MButton>
          <MButton
            size="lg"
            block
            disabled={!canSave}
            loading={adjust.isPending}
            onClick={() => adjust.mutate({ productId: product.id, newPhysical: value, note: reason.trim() })}
          >
            <CheckIcon className="size-[18px]" />
            Simpan stok
          </MButton>
        </div>
    </>
  );
}

const PRODUCT_HISTORY_LIMIT = 20;

function ProductHistory({ productId }: { productId: string }) {
  const trpc = useTRPC();
  const logs = useQuery(trpc.admin.stock.logs.queryOptions({ productId, limit: PRODUCT_HISTORY_LIMIT }));
  return (
    <section className="flex flex-col gap-2 border-t border-ink-200 pt-3">
      <h3 className="text-[13px] font-bold text-ink-900">Riwayat stok</h3>
      {logs.isPending ? (
        <div role="status" aria-label="Memuat riwayat" className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : logs.isError ? (
        <div className="flex items-center gap-3 text-xs text-ink-500">
          <p className="flex-1">Riwayat belum bisa dimuat.</p>
          <button type="button" className="font-bold text-brand-700" onClick={() => logs.refetch()}>
            Coba lagi
          </button>
        </div>
      ) : logs.data.length === 0 ? (
        <p className="text-xs text-ink-500">Belum ada perubahan stok</p>
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-ink-200">
            {logs.data.map((log) => (
              <li key={log.id} className="flex items-center gap-3 py-2.5">
                <ChangeBadge change={log.change} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-sm font-medium text-ink-900">{REASON_LABEL[log.reason]}</p>
                  {log.note ? <p className="break-words text-xs text-ink-500">{log.note}</p> : null}
                  <p className="text-xs text-ink-500">
                    {log.actorName ?? "Sistem"} · {formatDateTime(log.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {logs.data.length === PRODUCT_HISTORY_LIMIT ? (
            <p className="text-xs text-ink-500">Menampilkan {PRODUCT_HISTORY_LIMIT} perubahan terakhir.</p>
          ) : null}
        </>
      )}
    </section>
  );
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat"
      className="flex flex-col lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-ink-200"
    >
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2.5 border-b border-ink-200 bg-white p-3 lg:px-5 lg:py-3.5 lg:last:border-b-0">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-12 rounded-lg" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
          <Skeleton className="h-12 w-full lg:hidden" />
        </div>
      ))}
    </div>
  );
}
