"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronRightIcon, EyeIcon, EyeOffIcon, PackageIcon, PencilIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { adminContentClass, AdminListSearch } from "@/components/desktop/admin-ui";
import { DesktopPagination, DesktopPaginationSkeleton } from "@/components/desktop/pagination";
import { DesktopSelect } from "@/components/desktop/select";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { SwipeRow } from "@/components/mobile/swipe-row";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductBadge } from "@/features/catalog";
import { ProductThumb } from "@/features/cart";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import {
  CONDITION_OPTIONS,
  STATUS_INPUT,
  STATUS_OPTIONS,
  useProductFilters,
  type ConditionFilter,
  type StatusFilter,
} from "../hooks/use-product-filters";
import { useSetProductActive, useSetProductsActive } from "../hooks/use-product-mutations";
import { DeleteProductDialog } from "./delete-product-dialog";
import { ProductTable, ProductTableSkeleton, type ProductRow } from "./product-table";

const DESKTOP_PAGE_SIZE = 7;

/** Satu baris filter HP mewakili gabungan status dan kondisi di desktop. */
const PHONE_FILTERS: { label: string; status: StatusFilter; condition: ConditionFilter }[] = [
  { label: "Semua", status: "semua", condition: "semua" },
  { label: "Aktif", status: "aktif", condition: "semua" },
  { label: "Nonaktif", status: "nonaktif", condition: "semua" },
  { label: "Stok menipis", status: "menipis", condition: "semua" },
  { label: "Bekas", status: "semua", condition: "bekas" },
];

const listInput = (status: StatusFilter, condition: ConditionFilter) => ({
  ...STATUS_INPUT[status],
  condition: condition === "semua" ? undefined : condition,
});

export function ProductList() {
  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <ProductListContent />
    </Suspense>
  );
}

function ProductListContent() {
  const trpc = useTRPC();
  const isDesktop = useIsDesktop();
  const { q, text, setText, categoryId, condition, status, page, setFilters, setPage } = useProductFilters();
  const [searching, setSearching] = useState(Boolean(q));
  const [deleting, setDeleting] = useState<ProductRow | null>(null);
  const [selection, setSelection] = useState<{ scope: string; ids: string[] }>({ scope: "", ids: [] });
  const setActive = useSetProductActive();
  const setManyActive = useSetProductsActive();

  const products = useQuery({
    ...trpc.admin.products.list.queryOptions({
      ...listInput(status, condition),
      categoryId,
      q: q || undefined,
      ...(isDesktop ? { page, pageSize: DESKTOP_PAGE_SIZE } : { pageSize: 100 }),
    }),
    placeholderData: isDesktop ? keepPreviousData : undefined,
  });
  const categories = useQuery(trpc.admin.categories.list.queryOptions(undefined, { enabled: isDesktop }));
  const count = (i: number) =>
    trpc.admin.products.list.queryOptions(
      { ...listInput(PHONE_FILTERS[i].status, PHONE_FILTERS[i].condition), pageSize: 1 },
      { enabled: !isDesktop },
    );
  const counts = [useQuery(count(0)), useQuery(count(1)), useQuery(count(2)), useQuery(count(3)), useQuery(count(4))].map(
    (query) => query.data?.total,
  );

  const items = products.data?.items ?? [];
  const total = products.data?.total ?? 0;
  const pageCount = products.data?.pageCount ?? 1;
  const firstRow = ((products.data?.page ?? 1) - 1) * DESKTOP_PAGE_SIZE + 1;
  const filtered = Boolean(q || categoryId) || status !== "semua" || condition !== "semua";
  const hasSearch = searching || Boolean(text);

  // Baris terakhir di halaman terakhir bisa hilang setelah dihapus atau disembunyikan.
  const beyondLastPage = isDesktop && products.isSuccess && !products.isPlaceholderData && page > Math.max(1, pageCount);
  useEffect(() => {
    if (beyondLastPage) setPage(Math.max(1, pageCount));
  });

  // Pilihan hanya berlaku untuk hasil yang sedang tampil, jadi tidak ada baris tersembunyi yang ikut berubah.
  const scope = JSON.stringify([q, categoryId, condition, status, page]);
  const selected = selection.scope === scope ? items.filter((p) => selection.ids.includes(p.id)).map((p) => p.id) : [];
  const toggleSelected = (id: string) =>
    setSelection({ scope, ids: selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id] });
  const clearSelection = () => setSelection({ scope, ids: [] });
  const applyToSelected = (isActive: boolean) =>
    setManyActive.mutate({ ids: selected, isActive }, { onSuccess: clearSelection });
  const bulkPending = (isActive: boolean) => setManyActive.isPending && setManyActive.variables.isActive === isActive;

  return (
    <div className={pageClass}>
      <AdminHeader
        title="Produk"
        right={
          <AdminHeaderAction
            label={hasSearch ? "Tutup pencarian" : "Cari"}
            onClick={() => {
              if (hasSearch) setText("");
              setSearching(!hasSearch);
            }}
          >
            {hasSearch ? <XIcon className="size-6" strokeWidth={1.8} /> : <SearchIcon className="size-6" strokeWidth={1.8} />}
          </AdminHeaderAction>
        }
      />
      {hasSearch ? (
        <div className="border-b border-ink-200 bg-white px-3 py-2 lg:hidden">
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus
              type="search"
              aria-label="Cari produk"
              placeholder="Cari nama atau SKU"
              maxLength={100}
              value={text}
              onChange={(e) => {
                setSearching(true);
                setText(e.target.value);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </div>
      ) : null}
      <PhoneFilters
        active={categoryId ? -1 : PHONE_FILTERS.findIndex((f) => f.status === status && f.condition === condition)}
        counts={counts}
        onPick={(f) => setFilters({ status: f.status, kondisi: f.condition, kategori: null })}
      />

      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        {selected.length > 0 ? (
          <div className="hidden min-h-11 items-center gap-2.5 lg:flex">
            <p role="status" className="flex-1 text-sm font-bold text-ink-900">
              {selected.length} produk dipilih
            </p>
            <MButton
              size="sm"
              variant="secondary"
              loading={bulkPending(true)}
              disabled={setManyActive.isPending}
              onClick={() => applyToSelected(true)}
            >
              {bulkPending(true) ? null : <EyeIcon className="size-[18px]" />}
              Tampilkan
            </MButton>
            <MButton
              size="sm"
              variant="secondary"
              loading={bulkPending(false)}
              disabled={setManyActive.isPending}
              onClick={() => applyToSelected(false)}
            >
              {bulkPending(false) ? null : <EyeOffIcon className="size-[18px]" />}
              Sembunyikan
            </MButton>
            <MButton size="sm" variant="outline" disabled={setManyActive.isPending} onClick={clearSelection}>
              Batal pilih
            </MButton>
          </div>
        ) : (
          <DesktopFilters
            text={text}
            onText={setText}
            categoryId={categoryId}
            categories={categories.data}
            condition={condition}
            status={status}
            onChange={setFilters}
          />
        )}

        {products.isPending ? (
          <ListSkeleton />
        ) : products.isError ? (
          <ErrorState
            description={products.error.message}
            onRetry={() => products.refetch()}
            className={desktopStatePanel}
          />
        ) : items.length === 0 ? (
          <EmptyState
            className={desktopStatePanel}
            icon={PackageIcon}
            title={filtered ? "Produk tidak ditemukan" : "Belum ada produk"}
            description={
              filtered
                ? "Coba ubah kata kunci atau filter."
                : "Tambahkan produk pertama untuk ditampilkan di katalog."
            }
          />
        ) : (
          <>
            <ul className="lg:hidden">
              {items.map((p) => (
                <li key={p.id} className={phoneItemClass}>
                  <SwipeRow
                    actionWidth={168}
                    actions={
                      <>
                        <Link
                          href={`/admin/produk/${p.id}`}
                          className="flex flex-1 flex-col items-center justify-center gap-1 bg-brand-600 text-xs font-bold text-white"
                        >
                          <PencilIcon className="size-5" />
                          Ubah
                        </Link>
                        <button
                          type="button"
                          disabled={setActive.isPending}
                          onClick={() => setActive.mutate({ id: p.id, isActive: !p.isActive })}
                          className="flex flex-1 flex-col items-center justify-center gap-1 bg-warning text-xs font-bold text-white"
                        >
                          {p.isActive ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                          {p.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </>
                    }
                  >
                    <Link href={`/admin/produk/${p.id}`} className={phoneRowClass}>
                      <ProductThumb src={p.thumbnailUrl} alt="" className="size-[60px] rounded-[10px]" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="line-clamp-2 text-sm font-medium text-ink-900">{p.name}</p>
                        <div className="flex items-center gap-1.5">
                          <ProductBadge kind={p.condition} />
                          <span
                            className={cn(
                              "inline-flex rounded-md px-2 py-[3px] text-[11px] leading-[1.2] font-bold",
                              p.isActive ? "bg-success-soft text-success" : "bg-ink-100 text-ink-500",
                            )}
                          >
                            {p.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                          <span className={cn("text-xs font-medium", p.condition === "bekas" ? "text-warning" : "text-ink-500")}>
                            {p.condition === "bekas" ? `Sisa ${p.available} unit` : `Stok ${p.available}`}
                          </span>
                        </div>
                        <p className="text-[15px] font-bold text-brand-700">{formatRupiah(p.price)}</p>
                      </div>
                      <ChevronRightIcon className="size-[18px] shrink-0 text-ink-500" />
                    </Link>
                  </SwipeRow>
                </li>
              ))}
            </ul>
            <div aria-busy={products.isPlaceholderData} className={cn("hidden lg:block", products.isPlaceholderData && "opacity-60")}>
              <ProductTable items={items} selected={selected} onToggle={toggleSelected} onDelete={setDeleting} />
            </div>
            <div className={tableFooterClass}>
              <p role="status" className="flex-1 text-[13px] leading-[1.35] font-medium text-ink-500">
                {`Menampilkan ${firstRow}–${firstRow + items.length - 1} dari ${total} produk`}
              </p>
              <DesktopPagination page={page} pageCount={pageCount} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      <PhoneAddBar />
      <DeleteProductDialog product={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </div>
  );
}

const desktopStatePanel = "lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white";

const pageClass = "flex flex-1 flex-col pb-[76px] lg:pb-0";
const phoneItemClass = "border-b border-ink-200 bg-white";
const phoneRowClass = "flex items-center gap-3 p-3";
const tableFooterClass = "hidden items-center gap-2 lg:flex";

function PhoneFilters({
  active,
  counts,
  onPick,
}: {
  active: number;
  counts?: (number | undefined)[];
  onPick?: (filter: (typeof PHONE_FILTERS)[number]) => void;
}) {
  return (
    <div className="cjt-no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-200 bg-white px-3 py-2.5 lg:hidden">
      {PHONE_FILTERS.map((f, i) => (
        <button
          key={f.label}
          type="button"
          aria-pressed={i === active}
          onClick={() => onPick?.(f)}
          className={cn(
            "inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-[17px] border-[1.5px] px-3.5 text-[13px] font-bold whitespace-nowrap",
            i === active ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-900",
          )}
        >
          {f.label}
          {/* Tempatnya sudah disediakan, jadi chip tidak melebar saat jumlahnya datang. */}
          <span className="min-w-[2ch] text-center font-medium opacity-80">{counts?.[i]}</span>
        </button>
      ))}
    </div>
  );
}

function DesktopFilters({
  text = "",
  onText,
  categoryId,
  categories = [],
  condition = "semua",
  status = "semua",
  onChange,
}: {
  text?: string;
  onText?: (text: string) => void;
  categoryId?: string;
  categories?: { id: string; name: string }[];
  condition?: ConditionFilter;
  status?: StatusFilter;
  onChange?: ReturnType<typeof useProductFilters>["setFilters"];
}) {
  return (
    <div className="hidden flex-wrap items-center gap-2.5 lg:flex">
      <AdminListSearch label="Cari nama produk" value={text} onChange={onText} className="basis-[480px] xl:basis-0" />
      <DesktopSelect
        label="Kategori"
        className="order-1 max-w-[220px] xl:order-none"
        value={categoryId ?? "semua"}
        options={[
          { value: "semua", label: "Semua kategori" },
          ...categories.map((c) => ({ value: c.id, label: c.name })),
        ]}
        onChange={(value) => onChange?.({ kategori: value })}
      />
      <DesktopSelect
        label="Kondisi"
        className="order-1 xl:order-none"
        value={condition}
        options={CONDITION_OPTIONS}
        onChange={(value) => onChange?.({ kondisi: value })}
      />
      <DesktopSelect
        label="Status"
        className="order-1 xl:order-none"
        value={status}
        options={STATUS_OPTIONS}
        onChange={(value) => onChange?.({ status: value })}
      />
      <MLink href="/admin/produk/baru" size="sm" className="px-5 text-[15px]">
        <PlusIcon className="size-[18px]" />
        Tambah produk
      </MLink>
    </div>
  );
}

function PhoneAddBar() {
  return (
    <StickyBar className="bottom-[68px] lg:hidden">
      <MLink href="/admin/produk/baru" size="lg" block>
        <PlusIcon className="size-[18px]" />
        Tambah produk
      </MLink>
    </StickyBar>
  );
}

function ProductListSkeleton() {
  return (
    <div className={pageClass}>
      <AdminHeader
        title="Produk"
        right={
          <AdminHeaderAction label="Cari">
            <SearchIcon className="size-6" strokeWidth={1.8} />
          </AdminHeaderAction>
        }
      />
      <PhoneFilters active={0} />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <DesktopFilters />
        <ListSkeleton />
      </div>
      <PhoneAddBar />
    </div>
  );
}

function ListSkeleton() {
  return (
    <>
      <div className="hidden lg:block">
        <ProductTableSkeleton rows={DESKTOP_PAGE_SIZE} />
      </div>
      <div className={tableFooterClass}>
        <SkeletonText className="h-10 flex-1 justify-center text-[13px] leading-[1.35]" bar="w-52" />
        <DesktopPaginationSkeleton />
      </div>
      <div role="status" className="flex flex-col lg:hidden">
        <span className="sr-only">Memuat produk</span>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={cn(phoneItemClass, phoneRowClass)}>
            <Skeleton className="size-[60px] shrink-0 rounded-[10px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <SkeletonText className="text-sm" bar="w-4/5" />
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-[19px] w-10" />
                <Skeleton className="h-[19px] w-11" />
                <SkeletonText className="w-12 text-xs" />
              </div>
              <SkeletonText className="text-[15px]" bar="w-24" />
            </div>
            <ChevronRightIcon className="size-[18px] shrink-0 text-ink-300" />
          </div>
        ))}
      </div>
    </>
  );
}
