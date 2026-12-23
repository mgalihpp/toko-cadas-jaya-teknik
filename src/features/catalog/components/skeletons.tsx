import { ArrowDownUpIcon, ChevronDownIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CATALOG_PAGE_SIZE } from "../schemas";
import { ActiveChipsSkeleton } from "./active-chips-skeleton";
import { SwitchTrack } from "./filter-controls";
import { FilterDivider, filterPanelClass } from "./filter-panel-frame";

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[10px] border border-ink-200 bg-white",
        className,
      )}
      aria-hidden
    >
      <div className="relative aspect-square w-full">
        <Skeleton className="size-full rounded-none" />
        <span className="absolute top-2 left-2 h-[19px] w-10 rounded-md bg-white/80 lg:rounded-sm" />
        <span className="absolute top-2 right-2 size-8 rounded-full bg-white/90" />
      </div>
      <div className="flex flex-col gap-1 p-2.5">
        <SkeletonText lines={2} className="min-h-[2.6em] text-[13px] leading-[1.35] lg:min-h-[35px]" />
        <SkeletonText className="text-base leading-[1.35]" bar="w-[60%]" />
        <SkeletonText className="text-xs leading-[1.35]" bar="w-[40%]" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-2.5 px-3 py-2.5 lg:grid-cols-4 lg:gap-4 lg:px-0", className)}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Pengganti deretan filter aktif selama produk dimuat, hanya di desktop. */
export function ChipRowSkeleton() {
  return (
    <div className="mt-3.5 hidden gap-2 lg:flex" aria-hidden>
      <Skeleton className="h-[19px] w-[90px] rounded-[6px]" />
      <Skeleton className="h-[19px] w-[90px] rounded-[6px]" />
    </div>
  );
}

function FilterPanelSkeleton() {
  const heading = "text-sm leading-[1.35] font-bold text-ink-900";
  const row = "flex items-center gap-2.5";
  return (
    <div className={filterPanelClass} aria-hidden>
      <div className="flex items-center gap-2">
        <p className="flex-1 text-lg leading-[1.35] font-bold text-ink-900">Filter</p>
        <span className="text-[13px] leading-[1.35] font-bold text-brand-600">Reset</span>
      </div>
      <div className="flex flex-col gap-2.5">
        <p className={heading}>Kondisi</p>
        {["Semua", "Baru", "Bekas"].map((label) => (
          <div key={label} className={row}>
            <span className="size-5 rounded-full border-2 border-[#B6C2CD]" />
            <span className="text-sm leading-[1.35] font-medium text-ink-900">{label}</span>
          </div>
        ))}
      </div>
      <FilterDivider />
      <div className="flex flex-col gap-2.5">
        <p className={heading}>Kategori</p>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={row}>
            <span className="size-5 rounded-[5px] border-2 border-[#B6C2CD] bg-white" />
            <SkeletonText className="flex-1 text-sm leading-[1.35]" bar={i % 2 ? "w-24" : "w-32"} />
            <SkeletonText className="text-xs leading-[1.35]" bar="w-3.5" />
          </div>
        ))}
      </div>
      <FilterDivider />
      <div className="flex flex-col gap-2.5">
        <p className={heading}>Rentang harga</p>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-[42px] flex-1 rounded-[8px]" />
          <span className="text-sm text-ink-500">–</span>
          <Skeleton className="h-[42px] flex-1 rounded-[8px]" />
        </div>
        <div className="-mx-0.5 -mb-1 h-7 px-2.5 pt-3">
          <Skeleton className="h-1 rounded-sm" />
        </div>
      </div>
      <FilterDivider />
      <div className="flex items-center gap-2">
        <span className="flex-1 text-sm leading-[1.35] font-medium text-ink-900">Hanya yang tersedia</span>
        <SwitchTrack on={false} />
      </div>
    </div>
  );
}

/** Pencarian, tombol filter, dan deretan pilihan di atas katalog versi HP. */
function MobileToolbarSkeleton() {
  const chip = "h-[34px] shrink-0 rounded-[17px]";
  return (
    <div
      className="sticky top-14 z-10 flex flex-col gap-2.5 border-b border-ink-200 bg-white px-3 py-2.5 lg:hidden"
      aria-hidden
    >
      <div className="flex items-center gap-2">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
          <SearchIcon className="size-5 shrink-0 text-brand-600" strokeWidth={2} />
          <span className="text-sm text-ink-500">Cari bor, gerinda, kompresor</span>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 text-brand-600">
          <SlidersHorizontalIcon className="size-[22px]" strokeWidth={2} />
        </span>
      </div>
      <div className="flex gap-2 overflow-hidden">
        <Skeleton className={cn(chip, "w-[74px]")} />
        <Skeleton className={cn(chip, "w-[61px]")} />
        <Skeleton className={cn(chip, "w-[68px]")} />
        <Skeleton className={cn(chip, "w-[104px]")} />
        <Skeleton className={cn(chip, "w-[92px]")} />
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <MobileToolbarSkeleton />
      <DesktopBreadcrumb items={[{ label: "Katalog" }]} />
      <div role="status" className="flex flex-1 flex-col lg:flex-row lg:items-start lg:gap-6">
        <span className="sr-only">Memuat katalog</span>
        <FilterPanelSkeleton />
        <div className="flex flex-1 flex-col lg:min-w-0">
          <div className="flex items-center gap-2 px-3 pt-2.5 lg:gap-2.5 lg:p-0" aria-hidden>
            <SkeletonText className="flex-1 text-[13px] lg:text-sm" bar="w-[130px]" />
            <span className="flex items-center gap-1 text-[13px] font-bold text-brand-700 lg:hidden">
              <ArrowDownUpIcon className="size-4" />
              <SkeletonText bar="w-14" />
              <ChevronDownIcon className="size-4" />
            </span>
            <span className="hidden text-[13px] text-ink-500 lg:block">Urutkan</span>
            <Skeleton className="hidden h-[42px] w-[170px] rounded-[8px] lg:block" />
          </div>
          <ActiveChipsSkeleton />
          <ProductGridSkeleton count={CATALOG_PAGE_SIZE} className="lg:pt-3.5 lg:pb-0" />
          <div className="mt-7 hidden justify-center gap-1.5 lg:flex" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="size-10 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
