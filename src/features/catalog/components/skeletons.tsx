import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { FilterDivider, filterPanelClass } from "./catalog-filter-panel";

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("overflow-hidden rounded-[10px] border border-ink-200 bg-white", className)}
      aria-hidden
    >
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-1.5 p-2.5">
        <Skeleton className="h-3 w-full rounded-md" />
        <Skeleton className="h-3 w-[70%] rounded-md" />
        <Skeleton className="mt-1 h-[18px] w-[55%] rounded-md" />
        <Skeleton className="h-2.5 w-[35%] rounded-md" />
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
      <Skeleton className="h-6 w-[90px] rounded-md" />
      <Skeleton className="h-6 w-[90px] rounded-md" />
    </div>
  );
}

function FilterPanelSkeleton() {
  const heading = "text-sm leading-[1.35] font-bold text-ink-900";
  const row = "flex items-center gap-2.5";
  return (
    <div className={filterPanelClass} aria-hidden>
      <p className="text-lg leading-[1.35] font-bold text-ink-900">Filter</p>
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
            <Skeleton className="h-3 w-24 rounded-md" />
            <Skeleton className="ml-auto h-3 w-3.5 rounded-md" />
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
        <Skeleton className="mx-2 my-2.5 h-1 rounded-sm" />
      </div>
      <FilterDivider />
      <div className="flex items-center gap-2">
        <span className="flex-1 text-sm leading-[1.35] font-medium text-ink-900">Hanya yang tersedia</span>
        <Skeleton className="h-[26px] w-11 rounded-full" />
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <DesktopBreadcrumb items={[{ label: "Katalog" }]} />
      <div role="status" className="flex flex-1 flex-col lg:flex-row lg:items-start lg:gap-6">
        <span className="sr-only">Memuat katalog</span>
        <FilterPanelSkeleton />
        <div className="lg:min-w-0 lg:flex-1">
          <div className="px-3 pt-3 lg:flex lg:h-[42px] lg:items-center lg:justify-between lg:p-0">
            <Skeleton className="h-3.5 w-[130px] rounded-md" />
            <Skeleton className="hidden h-[42px] w-[170px] rounded-[8px] lg:block" />
          </div>
          <ProductGridSkeleton count={8} className="lg:pt-3.5 lg:pb-0 max-lg:[&>*:nth-child(n+7)]:hidden" />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div role="status" className="flex flex-1 flex-col bg-white">
      <span className="sr-only">Memuat produk</span>
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton className="h-5 w-24 rounded-md" />
        <Skeleton className="h-6 w-full rounded-md" />
        <Skeleton className="h-8 w-40 rounded-md" />
        <Skeleton className="h-20 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
      </div>
    </div>
  );
}
