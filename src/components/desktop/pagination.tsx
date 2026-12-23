import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Nomor halaman yang tampil: 1 2 3 4 … 8, dengan jendela mengikuti halaman aktif. */
export function pageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 6) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "gap", pageCount];
  if (page >= pageCount - 2) return [1, "gap", pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, "gap", page - 1, page, page + 1, "gap", pageCount];
}

const cell =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border-[1.5px] px-1.5 text-sm font-bold";
const idle = "border-ink-200 bg-white text-ink-900 enabled:hover:border-brand-600 disabled:text-ink-300";

export function DesktopPagination({
  page,
  pageCount,
  onPageChange,
  className,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Halaman" className={cn("hidden items-center justify-center gap-1.5 lg:flex", className)}>
      <button
        type="button"
        aria-label="Halaman sebelumnya"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={cn(cell, idle)}
      >
        ‹
      </button>
      {pageNumbers(page, pageCount).map((n, i) =>
        n === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className={cn(cell, "border-ink-200 bg-white text-ink-900")}>
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            aria-label={`Halaman ${n}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onPageChange(n)}
            className={cn(cell, n === page ? "border-brand-600 bg-brand-600 text-white" : idle)}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="Halaman berikutnya"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className={cn(cell, idle)}
      >
        ›
      </button>
    </nav>
  );
}

/** Tempat tombol halaman selama jumlah halamannya belum diketahui. */
export function DesktopPaginationSkeleton() {
  return (
    <div aria-hidden className="hidden items-center justify-center gap-1.5 lg:flex">
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="size-10 rounded-lg" />
      ))}
    </div>
  );
}
