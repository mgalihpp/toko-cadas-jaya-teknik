"use client";

import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDownUpIcon, ChevronDownIcon, RefreshCwIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { DesktopPagination } from "@/components/desktop/pagination";
import { DesktopSelect } from "@/components/desktop/select";
import { MButton } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { useScrollHidden } from "@/components/mobile/use-scroll-hidden";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useCatalogNavigation } from "../hooks/use-catalog-navigation";
import {
  CATALOG_PAGE_SIZE,
  CLEARED_FILTERS,
  hasActiveFilters,
  SORT_OPTIONS,
  toProductListInput,
  type CatalogFilters,
  type CatalogSort,
} from "../schemas";
import type { ProductSummary } from "../types";
import { ActiveFilterChips } from "./active-filter-chips";
import { CatalogFilterPanel } from "./catalog-filter-panel";
import { CatalogFilterSheet } from "./catalog-filter-sheet";
import { CatalogSearch } from "./catalog-search";
import { ProductCard } from "./product-card";
import { ChipRowSkeleton, ProductCardSkeleton, ProductGridSkeleton } from "./skeletons";

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-[34px] shrink-0 items-center rounded-[17px] border-[1.5px] px-3.5 text-[13px] font-bold whitespace-nowrap",
        active ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-900",
      )}
    >
      {children}
    </button>
  );
}

function emptyDescription(filters: CatalogFilters) {
  const parts: string[] = [];
  if (filters.condition) parts.push(`filter ${filters.condition === "baru" ? "Baru" : "Bekas"}`);
  if (filters.maxPrice !== undefined) parts.push(`harga di bawah ${formatRupiah(filters.maxPrice)}`);
  else if (filters.minPrice !== undefined) parts.push(`harga mulai ${formatRupiah(filters.minPrice)}`);
  if (filters.inStock) parts.push("stok tersedia");
  const target = filters.q ? `Tidak ada hasil untuk "${filters.q}"` : "Tidak ada hasil";
  const withFilters = parts.length > 0 ? ` dengan ${parts.join(" dan ")}` : "";
  return `${target}${withFilters}. Coba kata kunci lain atau longgarkan filter.`;
}

/** Gulir tanpa batas khusus HP. Di desktop disembunyikan, jadi sentinelnya tidak pernah memicu pemuatan. */
function MoreProducts({
  filters,
  firstPageCount,
  total,
}: {
  filters: CatalogFilters;
  firstPageCount: number;
  total: number;
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [page, setPage] = useState(filters.page);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const loaded = (filters.page - 1) * CATALOG_PAGE_SIZE + firstPageCount + items.length;
  const done = loaded >= total;

  useEffect(() => {
    const node = sentinel.current;
    if (!node || done) return;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        setLoading(true);
        try {
          const next = await queryClient.fetchQuery(
            trpc.catalog.products.queryOptions({ ...toProductListInput(filters), page: page + 1 })
          );
          setItems((prev) => [...prev, ...next.items]);
          setPage(page + 1);
        } finally {
          setLoading(false);
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [done, loading, page, filters, queryClient, trpc]);

  return (
    <div className="contents lg:hidden">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
      {done ? null : (
        <div ref={sentinel} className="col-span-full grid grid-cols-2 gap-2.5">
          {loading ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function CatalogView({ filters }: { filters: CatalogFilters }) {
  const trpc = useTRPC();
  const { data: list } = useSuspenseQuery(
    trpc.catalog.products.queryOptions(toProductListInput(filters))
  );
  const { data: categories } = useSuspenseQuery(trpc.catalog.categories.queryOptions());
  const { current, update, reset, isPending } = useCatalogNavigation(filters);
  const [filterOpen, setFilterOpen] = useState(false);

  const hasFilters = hasActiveFilters(filters);
  const filtered = hasFilters || Boolean(filters.q);
  const pageCount = Math.ceil(list.total / CATALOG_PAGE_SIZE);
  const pastLastPage = list.items.length === 0 && list.total > 0;
  const activeCount = [
    filters.categorySlugs?.length ? "kategori" : undefined,
    filters.condition,
    filters.minPrice !== undefined || filters.maxPrice !== undefined ? "harga" : undefined,
    filters.inStock ? "stok" : undefined,
  ].filter(Boolean).length;
  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? "Terbaru";
  const allActive = !filters.condition && !filters.categorySlugs?.length;
  const queryKey = JSON.stringify(filters);
  const scrolledDown = useScrollHidden();
  const onlyCategory = filters.categorySlugs?.length === 1 ? filters.categorySlugs[0] : undefined;
  const categoryName = categories.find((c) => c.slug === onlyCategory)?.name;

  function goToPage(page: number) {
    update({ page }, { keepPage: true });
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Katalog produk" backHref="/" className="lg:hidden" />
      <h1 className="sr-only max-lg:hidden">Katalog produk</h1>
      <div
        className={cn(
          "sticky top-14 z-10 flex flex-col gap-2.5 border-b border-ink-200 bg-white px-3 py-2.5 transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden",
          scrolledDown && "-translate-y-full",
        )}
      >
        <div className="flex items-center gap-2">
          <CatalogSearch value={filters.q ?? ""} onSearch={(q) => update({ q })} className="flex-1" />
          <button
            type="button"
            aria-label="Filter"
            onClick={() => setFilterOpen(true)}
            className="relative flex size-11 shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 text-brand-600"
          >
            <SlidersHorizontalIcon className="size-[22px]" strokeWidth={2} />
            {activeCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 flex size-[18px] items-center justify-center rounded-full bg-accent-yellow text-[11px] font-bold text-ink-900">
                {activeCount}
              </span>
            ) : null}
          </button>
        </div>
        <div className="cjt-no-scrollbar flex gap-2 overflow-x-auto">
          <FilterChip active={allActive} onClick={() => update({ condition: undefined, categorySlugs: undefined })}>
            Semua
          </FilterChip>
          <FilterChip
            active={filters.condition === "baru"}
            onClick={() => update({ condition: filters.condition === "baru" ? undefined : "baru" })}
          >
            Baru
          </FilterChip>
          <FilterChip
            active={filters.condition === "bekas"}
            onClick={() => update({ condition: filters.condition === "bekas" ? undefined : "bekas" })}
          >
            Bekas
          </FilterChip>
          {categories.map((category) => (
            <FilterChip
              key={category.id}
              active={filters.categorySlugs?.includes(category.slug) ?? false}
              onClick={() =>
                update({ categorySlugs: filters.categorySlugs?.includes(category.slug) ? undefined : [category.slug] })
              }
            >
              {category.name}
            </FilterChip>
          ))}
        </div>
      </div>

      <DesktopBreadcrumb
        items={
          categoryName
            ? [{ label: "Katalog", href: "/produk" }, { label: categoryName }]
            : [{ label: "Katalog" }]
        }
      />

      <div className="flex flex-1 flex-col lg:flex-row lg:items-start lg:gap-6">
        <CatalogFilterPanel filters={current} categories={categories} onChange={update} />

        <div className="flex flex-1 flex-col lg:min-w-0" aria-busy={isPending}>
          <div className="flex items-center gap-2 px-3 pt-2.5 lg:gap-2.5 lg:p-0">
            <p
              className="flex-1 text-[13px] font-medium text-ink-500 lg:text-sm"
              aria-live="polite"
            >
              {list.total} produk ditemukan
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 text-[13px] font-bold text-brand-700 lg:hidden"
                >
                  <ArrowDownUpIcon className="size-4" />
                  {sortLabel}
                  <ChevronDownIcon className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={filters.sort}
                  onValueChange={(value) => update({ sort: value as CatalogSort })}
                >
                  {SORT_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="text-[13px] text-ink-500" aria-hidden>
                Urutkan
              </span>
              <DesktopSelect
                label="Urutkan"
                value={current.sort}
                options={SORT_OPTIONS}
                onChange={(sort) => update({ sort })}
                className="h-[42px] w-[170px] rounded-[8px] font-bold"
              />
            </div>
          </div>

          {isPending ? (
            <div className="hidden lg:block" role="status">
              <span className="sr-only">Memuat produk</span>
              {filtered || hasActiveFilters(current) ? <ChipRowSkeleton /> : null}
              <ProductGridSkeleton count={CATALOG_PAGE_SIZE} className="lg:pt-3.5 lg:pb-0" />
            </div>
          ) : null}

          <div className={cn("flex flex-1 flex-col", isPending && "lg:hidden")}>
            <ActiveFilterChips filters={filters} categories={categories} onChange={update} />

            {list.items.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 px-6 py-14 text-center lg:mt-3.5 lg:gap-3 lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:py-[90px]">
                <span className="flex size-24 items-center justify-center rounded-full bg-brand-100 lg:size-[120px]">
                  <SearchIcon className="size-11 text-brand-600 lg:size-14" strokeWidth={1.6} />
                </span>
                <h2 className="text-lg font-bold text-ink-900 lg:text-[22px] lg:leading-[1.35]">
                  {pastLastPage
                    ? "Tidak ada produk di halaman ini"
                    : filtered
                      ? "Produk tidak ditemukan"
                      : "Belum ada produk"}
                </h2>
                <p className="max-w-[290px] text-sm text-ink-500 lg:max-w-[460px] lg:text-[15px] lg:leading-[1.35]">
                  {pastLastPage
                    ? `Daftar produk ini hanya sampai halaman ${pageCount}.`
                    : filtered
                      ? emptyDescription(filters)
                      : "Produk akan tampil di sini setelah ditambahkan oleh toko."}
                </p>
                {pastLastPage ? (
                  <MButton className="mt-1.5 px-6 lg:mt-0" onClick={() => goToPage(1)}>
                    Ke halaman pertama
                  </MButton>
                ) : filtered ? (
                  <div className="mt-1.5 flex flex-col items-center gap-2.5 lg:mt-0 lg:flex-row">
                    <MButton
                      size="sm"
                      className="h-[46px] px-6 lg:h-12 lg:px-[26px] lg:text-[15px]"
                      onClick={() => (hasFilters ? update(CLEARED_FILTERS) : reset())}
                    >
                      <RefreshCwIcon className="size-[18px]" />
                      Reset filter
                    </MButton>
                    <MButton
                      variant="secondary"
                      className="h-[46px] px-6 lg:h-12 lg:px-[22px]"
                      onClick={reset}
                    >
                      Lihat semua produk
                    </MButton>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                {filters.page > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToPage(1)}
                    className="mt-2.5 self-center text-[13px] font-bold text-brand-700 lg:hidden"
                  >
                    Lihat dari produk pertama
                  </button>
                ) : null}
                <div
                  className={cn(
                    "grid grid-cols-2 gap-2.5 px-3 py-2.5 transition-opacity lg:grid-cols-4 lg:gap-4 lg:px-0 lg:pt-3.5 lg:pb-0",
                    isPending && "pointer-events-none opacity-60",
                  )}
                >
                  {list.items.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 4} />
                  ))}
                  {filters.page < pageCount ? (
                    <MoreProducts
                      key={queryKey}
                      filters={filters}
                      firstPageCount={list.items.length}
                      total={list.total}
                    />
                  ) : null}
                </div>
                <DesktopPagination
                  page={filters.page}
                  pageCount={pageCount}
                  onPageChange={goToPage}
                  className="mt-7"
                />
              </>
            )}
          </div>
        </div>
      </div>

      <CatalogFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        categories={categories}
        onApply={(draft) => update(draft)}
      />
    </div>
  );
}
