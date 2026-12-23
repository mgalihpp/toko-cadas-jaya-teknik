"use client";

import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductReviewsSkeleton } from "@/features/reviews";
import { cn } from "@/lib/utils";
import { bodyClass, tabClass } from "./product-detail-tabs";
import { Divider, RelatedProductsSkeleton, StoreCard } from "./product-detail-view";
import { overlayButton } from "./product-gallery";

const SPEC_LABELS = ["Kondisi", "Kategori", null, null, "Stok"];

function GallerySkeleton() {
  return (
    <div className="lg:w-[46.6667%] lg:shrink-0">
      <div className="relative aspect-square w-full overflow-hidden lg:rounded-[14px]">
        <Skeleton className="size-full rounded-none" />
        <div className="absolute inset-x-3 top-3 flex items-center gap-2 lg:hidden">
          <span className={cn(overlayButton, "mr-auto")} />
          <span className={overlayButton} />
          <span className={overlayButton} />
          <span className={overlayButton} />
        </div>
      </div>
      <div className="mt-3 hidden grid-cols-[repeat(5,minmax(0,96px))] gap-2.5 lg:grid">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="aspect-square rounded-[10px]" />
        ))}
      </div>
    </div>
  );
}

function BuyBarSkeleton() {
  return (
    <>
      <div className="hidden flex-col gap-3.5 lg:flex">
        <div className="h-px bg-ink-200" />
        <div className="flex items-center gap-2">
          <p className="w-[110px] shrink-0 text-sm text-ink-500">Pengambilan</p>
          <Skeleton className="h-[42px] w-[90px] rounded-lg" />
          <Skeleton className="h-[42px] w-[130px] rounded-lg" />
        </div>
        <div className="flex items-center gap-3">
          <p className="w-[106px] shrink-0 text-sm text-ink-500">Jumlah</p>
          <Skeleton className="h-9 w-[107px] rounded-lg" />
          <SkeletonText className="text-[13px]" bar="w-20" />
        </div>
        <div className="mt-2 flex gap-3">
          <Skeleton className="h-[54px] max-w-60 flex-1 rounded-[10px]" />
          <Skeleton className="h-[54px] max-w-60 flex-1 rounded-[10px]" />
        </div>
        <div className="mt-1 flex items-center gap-4">
          <SkeletonText className="text-sm" bar="w-36" />
          <SkeletonText className="text-sm" bar="w-20" />
        </div>
      </div>
      <StickyBar className="lg:hidden">
        <Skeleton className="size-[52px] shrink-0 rounded-[10px]" />
        <Skeleton className="h-[52px] flex-[1.4] rounded-[10px]" />
        <Skeleton className="h-[52px] flex-1 rounded-[10px]" />
      </StickyBar>
    </>
  );
}

/** Kerangka halaman produk. Susunan dan ukurannya mengikuti `ProductDetailView`. */
export function ProductDetailLoading() {
  return (
    <div role="status" className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <span className="sr-only">Memuat produk</span>
      <DesktopBreadcrumb
        items={[{ label: "Katalog", href: "/produk" }, { label: <SkeletonText bar="w-72" /> }]}
      />
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-9" aria-hidden>
        <GallerySkeleton />
        <div className="flex flex-col lg:min-w-0 lg:flex-1 lg:gap-3.5">
          <div className="flex flex-col gap-2 bg-white p-3 lg:gap-3.5 lg:bg-transparent lg:p-0">
            <Skeleton className="h-[19px] w-12" />
            <SkeletonText
              className="text-[26px] leading-[1.35] lg:order-1 lg:text-4xl lg:leading-[1.35]"
              bar="w-40 lg:w-56"
            />
            <SkeletonText className="text-base leading-[1.35] lg:text-[28px] lg:leading-tight" bar="w-4/5" />
            <SkeletonText className="text-[13px] lg:text-[15px]" bar="w-44" />
            <SkeletonText className="order-2 hidden text-[15px] lg:flex" bar="w-44" />
          </div>
          <BuyBarSkeleton />
          <StoreCard className="hidden rounded-[12px] border border-ink-200 p-3.5 lg:mt-1.5 lg:flex lg:gap-3" />
        </div>
      </div>

      <div className="lg:hidden" aria-hidden>
        <Divider />
        <div className="bg-white p-3">
          <p className="text-base font-bold text-ink-900">Spesifikasi</p>
          {SPEC_LABELS.map((label, i) => (
            <div key={i} className="flex items-center gap-2 border-b border-ink-200 py-[9px] last:border-b-0">
              <div className="w-[110px] shrink-0 text-sm text-ink-500">{label ?? <SkeletonText bar="w-16" />}</div>
              <SkeletonText className="flex-1 text-sm" bar="w-2/5" />
            </div>
          ))}
        </div>
        <Divider />
        <div className="flex flex-col gap-2 bg-white p-3">
          <p className="text-base font-bold text-ink-900">Deskripsi produk</p>
          <SkeletonText lines={3} className="text-sm leading-normal" />
        </div>
      </div>

      <div className="mt-7 hidden rounded-[12px] border border-ink-200 bg-white p-5 lg:block" aria-hidden>
        <div className="mb-3.5 flex gap-7 border-b border-ink-200">
          {["Spesifikasi", "Deskripsi", "Pengambilan dan pembayaran", "Ulasan"].map((tab, i) => (
            <span key={tab} data-state={i === 0 ? "active" : "inactive"} className={tabClass}>
              {tab}
            </span>
          ))}
        </div>
        <div className="max-w-[640px]">
          {SPEC_LABELS.map((label, i) => (
            <div key={i} className="flex gap-2 border-b border-ink-200 py-3 text-sm leading-[1.35]">
              <div className="w-[200px] shrink-0 text-ink-500">{label ?? <SkeletonText bar="w-24" />}</div>
              <SkeletonText className="flex-1" bar="w-2/5" />
            </div>
          ))}
        </div>
        <SkeletonText lines={2} className={cn(bodyClass, "mt-8")} />
      </div>

      <Divider />
      <ProductReviewsSkeleton />
      <Divider />
      <StoreCard className="lg:hidden" />
      <RelatedProductsSkeleton />
    </div>
  );
}
