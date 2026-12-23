import { Skeleton } from "@/components/ui/skeleton";
import { ProductCardSkeleton } from "@/features/catalog";
import { cn } from "@/lib/utils";
import { HomeHeader, HomeNotice } from "./home-header";

export function HomeSkeleton() {
  return (
    <div role="status" className="relative flex flex-col">
      <span className="sr-only">Memuat beranda</span>
      <div className="lg:hidden">
        <HomeNotice />
        <HomeHeader />
      </div>
      <div className="m-3 lg:mx-0 lg:mt-5 lg:mb-0">
        <Skeleton className="h-[132px] w-full rounded-[14px] lg:h-[300px]" />
      </div>
      <div className="grid grid-cols-5 gap-y-3 bg-white px-2 py-3.5 lg:grid-cols-9 lg:gap-x-3 lg:bg-transparent lg:px-0 lg:pt-7 lg:pb-2">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className={cn("flex flex-col items-center gap-1.5 lg:gap-2", i >= 9 && "lg:hidden")}>
            <Skeleton className="size-[52px] rounded-2xl lg:size-[68px]" />
            <Skeleton className="h-2.5 w-10 rounded-md lg:h-[18px] lg:w-16" />
          </div>
        ))}
      </div>
      <div className="hidden py-7 lg:block">
        <Skeleton className="mb-4 h-[30px] w-[230px] rounded-md" />
        <div className="grid grid-cols-5 gap-5">
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
      <div className="h-2 lg:hidden" />
      <div className="flex flex-col gap-2.5 bg-white p-3 lg:hidden">
        <Skeleton className="h-[18px] w-[120px] rounded-md" />
        <div className="flex gap-2.5 overflow-hidden">
          {Array.from({ length: 3 }, (_, i) => (
            <ProductCardSkeleton key={i} className="w-[138px] shrink-0" />
          ))}
        </div>
      </div>
      <div className="h-2 lg:hidden" />
      <div className="grid grid-cols-2 gap-2.5 p-3 lg:hidden">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </div>
  );
}
