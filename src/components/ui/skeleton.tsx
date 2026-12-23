import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("cjt-skeleton rounded-md", className)}
      {...props}
    />
  )
}

/**
 * Pengganti teks yang masih dimuat. Isi `className` dengan kelas teks aslinya (ukuran, leading),
 * supaya tingginya sama persis dan halaman tidak bergeser saat teksnya datang.
 */
function SkeletonText({
  className,
  bar,
  lines = 1,
}: {
  className?: string
  /** Panjang batang, misalnya `w-24`. */
  bar?: string
  lines?: number
}) {
  return (
    <span data-slot="skeleton" className={cn("flex min-w-0 flex-col", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="flex h-[1lh] items-center">
          <span
            className={cn(
              "cjt-skeleton h-[.75em] rounded-sm",
              i > 0 && i === lines - 1 ? "w-3/5" : "w-full",
              lines === 1 && bar,
            )}
          />
        </span>
      ))}
    </span>
  )
}

export { Skeleton, SkeletonText }
