import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Riwayat status pesanan selama datanya dimuat. Jarak antar langkah mengikuti halaman pemakainya. */
export function TimelineSkeleton({
  steps,
  className,
  stepClassName,
}: {
  steps: number;
  className?: string;
  stepClassName?: string;
}) {
  return (
    <div className={cn("flex flex-col pt-1.5", className)} aria-hidden>
      {Array.from({ length: steps }, (_, i) => (
        <div key={i} className={cn("relative flex gap-3 pb-4 last:pb-0", stepClassName)}>
          <Skeleton className="z-10 size-6 shrink-0 rounded-full" />
          {i === steps - 1 ? null : <span className="absolute top-[26px] -bottom-1 left-[11px] w-0.5 bg-[#DCE3EA]" />}
          <div className="flex flex-col gap-0.5">
            <SkeletonText className="text-sm lg:leading-[1.35]" bar={i % 2 ? "w-24" : "w-32"} />
            <SkeletonText className="text-xs lg:leading-[1.35]" bar={i % 2 ? "w-36" : "w-28"} />
          </div>
        </div>
      ))}
    </div>
  );
}
