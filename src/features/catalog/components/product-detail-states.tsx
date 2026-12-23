import { PackageXIcon } from "lucide-react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MLink } from "@/components/mobile/m-button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCardSkeleton, ProductDetailSkeleton } from "./skeletons";
import { ProductNotFound } from "./status-views";

export function ProductDetailLoading() {
  return (
    <>
      <div className="flex flex-1 flex-col lg:hidden">
        <ProductDetailSkeleton />
      </div>
      <div role="status" className="hidden lg:block">
        <span className="sr-only">Memuat produk</span>
        <Skeleton className="my-[18px] h-[18px] w-80 rounded-md" />
        <div className="flex items-start gap-9">
          <div className="w-[46.6667%] shrink-0">
            <Skeleton className="aspect-square w-full rounded-[14px]" />
            <div className="mt-3 grid grid-cols-[repeat(5,minmax(0,96px))] gap-2.5">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="aspect-square rounded-[10px]" />
              ))}
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5">
            <Skeleton className="h-5 w-14 rounded-md" />
            <Skeleton className="h-[35px] w-4/5 rounded-md" />
            <Skeleton className="h-5 w-48 rounded-md" />
            <Skeleton className="h-12 w-56 rounded-md" />
            <Skeleton className="h-5 w-44 rounded-md" />
            <div className="h-px bg-ink-200" />
            <Skeleton className="h-[42px] w-80 rounded-lg" />
            <Skeleton className="h-9 w-64 rounded-lg" />
            <div className="mt-2 flex gap-3">
              <Skeleton className="h-[54px] max-w-60 flex-1 rounded-[10px]" />
              <Skeleton className="h-[54px] max-w-60 flex-1 rounded-[10px]" />
            </div>
            <Skeleton className="mt-7 h-[78px] w-full rounded-[12px]" />
          </div>
        </div>
        <Skeleton className="mt-7 h-[420px] w-full rounded-[12px]" />
        <div className="mt-9 grid grid-cols-5 gap-5">
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </>
  );
}

export function ProductDetailNotFound() {
  return (
    <>
      <div className="flex flex-1 flex-col lg:hidden">
        <ProductNotFound />
      </div>
      <div className="hidden lg:block">
        <DesktopBreadcrumb items={[{ label: "Katalog", href: "/produk" }, { label: "Produk tidak ditemukan" }]} />
        <section className="flex flex-col items-center gap-3 rounded-[12px] border border-ink-200 bg-white px-6 py-[72px] text-center">
          <span className="mb-2 flex size-24 items-center justify-center rounded-full bg-brand-100">
            <PackageXIcon className="size-11 text-brand-600" strokeWidth={1.8} />
          </span>
          <h1 className="text-[22px] leading-[1.35] font-bold text-ink-900">Produk ini sudah tidak tersedia</h1>
          <p className="text-[15px] text-ink-500">Mungkin sudah terjual atau tidak dijual lagi.</p>
          <MLink href="/produk" className="mt-3 px-6">
            Kembali ke katalog
          </MLink>
        </section>
      </div>
    </>
  );
}
