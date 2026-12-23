"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import { MessageSquareIcon, StarIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { Stars } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { formatDate, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/api/root";
import { useTRPC } from "@/trpc/client";
import { Initial, OwnerReply } from "./owner-reply";
import { ReviewPhotoStrip } from "./review-photo-strip";

type PublicReview = inferRouterOutputs<AppRouter>["reviews"]["listByProduct"]["items"][number];

const PREVIEW_LIMIT = 2;
const DESKTOP_PREVIEW_LIMIT = 3;

function ReviewItem({ review, className }: { review: PublicReview; className?: string }) {
  return (
    <li className={cn("flex gap-2.5 lg:gap-3.5", className)}>
      <Initial
        name={review.authorName}
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[13px] font-bold text-brand-700 lg:size-10 lg:text-base"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-[5px] lg:gap-1.5">
        <div className="flex items-center gap-2 lg:gap-2.5">
          <p className="flex-1 text-[13px] font-medium text-ink-900 lg:flex-none lg:text-sm lg:font-bold">{review.authorName}</p>
          <p className="text-xs text-ink-500 lg:text-[13px]">{formatDate(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} label={`Rating ${review.rating} dari 5`} className="size-[13px] lg:size-[15px]" />
        {review.comment ? (
          <p className="text-sm leading-normal whitespace-pre-line text-ink-900 lg:max-w-[720px] lg:text-[15px] lg:leading-[1.6]">{review.comment}</p>
        ) : null}
        <ReviewPhotoStrip photos={review.photos} className="lg:mt-0.5" thumbClassName="size-16 lg:size-[88px]" />
        {review.ownerReply ? (
          <OwnerReply
            reply={review.ownerReply}
            repliedAt={review.repliedAt}
            className="lg:max-w-[720px] lg:[&>p]:text-sm"
          />
        ) : null}
      </div>
    </li>
  );
}

function useAllReviews(productId: string, enabled: boolean) {
  const trpc = useTRPC();
  const list = useInfiniteQuery(
    trpc.reviews.listByProduct.infiniteQueryOptions(
      { productId, limit: 10 },
      { enabled, getNextPageParam: (page) => page.nextCursor }
    )
  );
  return { ...list, reviews: list.data?.pages.flatMap((p) => p.items) ?? [] };
}

type AllReviews = ReturnType<typeof useAllReviews>;

const listClass = "flex flex-col gap-3 lg:gap-[18px]";
const dividedClass = "border-t border-ink-200 pt-3 lg:pt-[18px]";

function ReviewListSkeleton({ count, preview }: { count: number; preview?: boolean }) {
  return (
    <div role="status" className={listClass}>
      <span className="sr-only">Memuat ulasan</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={cn(
            "flex gap-2.5 lg:gap-3.5",
            i > 0 && dividedClass,
            preview && i >= PREVIEW_LIMIT && "max-lg:hidden",
          )}
        >
          <Skeleton className="size-8 shrink-0 rounded-full lg:size-10" />
          <div className="flex min-w-0 flex-1 flex-col gap-[5px] lg:gap-1.5">
            <div className="flex items-center gap-2 lg:gap-2.5">
              <SkeletonText className="flex-1 text-[13px] lg:flex-none lg:text-sm" bar="w-28" />
              <SkeletonText className="text-xs lg:text-[13px]" bar="w-20" />
            </div>
            <Skeleton className="h-[13px] w-[73px] lg:h-[15px] lg:w-[83px]" />
            <SkeletonText className="text-sm leading-normal lg:text-[15px] lg:leading-[1.6]" bar="w-4/5 lg:w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-center gap-3 text-sm text-ink-500">
      <p>Ulasan belum bisa dimuat.</p>
      <button type="button" onClick={onRetry} className="font-bold text-brand-600">
        Coba lagi
      </button>
    </div>
  );
}

function AllReviewsList({ list }: { list: AllReviews }) {
  if (list.isPending) return <ReviewListSkeleton count={3} />;
  if (list.isError && list.reviews.length === 0) return <LoadError onRetry={() => list.refetch()} />;
  return (
    <ul className={listClass}>
      {list.reviews.map((review, i) => (
        <ReviewItem key={review.id} review={review} className={i > 0 ? dividedClass : undefined} />
      ))}
    </ul>
  );
}

function AllReviewsSheet({
  list,
  open,
  onOpenChange,
}: {
  list: AllReviews;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <SheetRoot open={open} onOpenChange={onOpenChange}>
      <BottomSheet title="Semua ulasan">
        <div className="flex h-12 shrink-0 items-center gap-1 pr-2 pl-4">
          <p className="flex-1 text-[17px] font-bold text-ink-900">Semua ulasan</p>
          <SheetClose aria-label="Tutup" className="flex size-11 items-center justify-center rounded-full text-ink-500">
            <XIcon className="size-[22px]" strokeWidth={1.8} />
          </SheetClose>
        </div>
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pb-6">
          <AllReviewsList list={list} />
          {list.hasNextPage ? (
            <MButton
              variant="outline"
              size="sm"
              block
              loading={list.isFetchingNextPage}
              onClick={() => list.fetchNextPage()}
            >
              Muat ulasan lainnya
            </MButton>
          ) : null}
        </div>
      </BottomSheet>
    </SheetRoot>
  );
}

const sectionClass =
  "flex flex-col gap-3 bg-white p-3 lg:mt-7 lg:gap-5 lg:rounded-[12px] lg:border lg:border-ink-200 lg:p-6";
const titleClass = "flex-1 text-base font-bold text-ink-900 lg:text-[22px] lg:leading-[1.35]";
const bodyClass = "flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-8";
const summaryClass =
  "flex items-center gap-3 rounded-[10px] bg-ink-50 p-3 lg:w-[260px] lg:shrink-0 lg:flex-col lg:items-start lg:gap-2 lg:rounded-[12px] lg:p-5";
const reviewsColumnClass = "flex min-w-0 flex-col gap-3 lg:flex-1 lg:gap-[18px]";

function SummaryNote() {
  return (
    <p className="mt-1.5 hidden w-full border-t border-ink-200 pt-3.5 text-xs leading-normal text-ink-500 lg:block">
      Rata-rata dihitung dari ulasan pembeli yang pesanannya sudah Selesai.
    </p>
  );
}

/** Bagian ulasan selama produknya sendiri masih dimuat. */
export function ProductReviewsSkeleton() {
  return (
    <div className={sectionClass}>
      <p className={titleClass}>Penilaian produk</p>
      <div className={bodyClass}>
        <div className={summaryClass}>
          <SkeletonText className="text-[30px] leading-none lg:text-[44px]" bar="w-14 lg:w-24" />
          <div className="flex flex-col gap-1 lg:gap-2">
            <Skeleton className="h-4 w-[88px] lg:h-5 lg:w-[108px]" />
            <SkeletonText className="text-xs lg:text-sm" bar="w-32" />
          </div>
          <SummaryNote />
        </div>
        <div className={reviewsColumnClass}>
          <ReviewListSkeleton count={2} />
        </div>
      </div>
    </div>
  );
}

export function ProductReviews({
  productId,
  ratingAvg,
  reviewCount,
}: {
  productId: string;
  ratingAvg: number | null;
  reviewCount: number;
}) {
  const trpc = useTRPC();
  const isDesktop = useIsDesktop();
  const [showAll, setShowAll] = useState(false);
  const all = useAllReviews(productId, showAll);
  const sectionRef = useRef<HTMLElement>(null);
  const preview = useQuery(
    trpc.reviews.listByProduct.queryOptions(
      { productId, limit: DESKTOP_PREVIEW_LIMIT },
      { enabled: reviewCount > 0 }
    )
  );
  const ready = reviewCount === 0 || !preview.isPending;
  useEffect(() => {
    if (ready && window.location.hash === "#ulasan") sectionRef.current?.scrollIntoView();
  }, [ready]);

  return (
    <section
      ref={sectionRef}
      id="ulasan"
      aria-labelledby="penilaian-produk"
      className={cn(sectionClass, "scroll-mt-14 lg:scroll-mt-[100px]")}
    >
      <div className="flex items-center">
        <h2 id="penilaian-produk" className={titleClass}>
          Penilaian produk
        </h2>
        {reviewCount > 0 ? (
          <button type="button" onClick={() => setShowAll(true)} className="text-[13px] font-bold text-brand-600 lg:hidden">
            Lihat semua
          </button>
        ) : null}
      </div>

      {reviewCount === 0 || ratingAvg === null ? (
        <div className="flex flex-col items-center gap-1.5 rounded-[10px] bg-ink-50 px-3 py-[18px] text-center lg:flex-row lg:gap-4 lg:rounded-[12px] lg:p-6 lg:text-left">
          <MessageSquareIcon className="size-8 text-ink-400 lg:hidden" strokeWidth={1.6} />
          <StarIcon className="hidden size-10 text-ink-400 lg:block" strokeWidth={1.6} />
          <div className="flex flex-col items-center gap-1.5 lg:items-start lg:gap-1">
            <p className="text-[15px] font-bold text-ink-900 lg:text-[17px]">Belum ada ulasan</p>
            <p className="max-w-[280px] text-[13px] text-ink-500 lg:max-w-none lg:text-sm">
              Ulasan akan muncul setelah pembeli menyelesaikan pesanannya.
            </p>
          </div>
        </div>
      ) : (
        <div className={bodyClass}>
          <div className={summaryClass}>
            <p className="text-[30px] leading-none font-bold text-ink-900 lg:text-[44px] lg:leading-none">
              {formatRating(ratingAvg)}
              <span className="text-sm font-medium text-ink-500 lg:text-lg lg:leading-none">/5</span>
            </p>
            <div className="flex flex-col gap-1 lg:gap-2">
              <Stars
                value={ratingAvg}
                label={`Rating rata-rata ${formatRating(ratingAvg)} dari 5`}
                className="size-4 lg:size-5"
              />
              <p className="text-xs text-ink-500 lg:text-sm">{reviewCount} ulasan dari pembeli</p>
            </div>
            <SummaryNote />
          </div>
          <div className={reviewsColumnClass}>
            {isDesktop && showAll ? (
              <>
                <AllReviewsList list={all} />
                <div className="flex gap-3">
                  {all.hasNextPage ? (
                    <MButton
                      variant="outline"
                      size="sm"
                      loading={all.isFetchingNextPage}
                      onClick={() => all.fetchNextPage()}
                    >
                      Muat ulasan lainnya
                    </MButton>
                  ) : null}
                  <MButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowAll(false);
                      sectionRef.current?.scrollIntoView();
                    }}
                  >
                    Tampilkan lebih sedikit
                  </MButton>
                </div>
              </>
            ) : (
              <>
                {preview.isPending ? (
                  <ReviewListSkeleton count={Math.min(reviewCount, DESKTOP_PREVIEW_LIMIT)} preview />
                ) : preview.isError ? (
                  <LoadError onRetry={() => preview.refetch()} />
                ) : (
                  <ul className={listClass}>
                    {preview.data.items.map((review, i) => (
                      <ReviewItem
                        key={review.id}
                        review={review}
                        className={cn(i > 0 && dividedClass, i >= PREVIEW_LIMIT && "max-lg:hidden")}
                      />
                    ))}
                  </ul>
                )}
                {reviewCount > PREVIEW_LIMIT ? (
                  <MButton
                    variant="outline"
                    size="sm"
                    className={cn(
                      "w-full lg:w-auto lg:self-start",
                      reviewCount <= DESKTOP_PREVIEW_LIMIT && "lg:hidden"
                    )}
                    onClick={() => setShowAll(true)}
                  >
                    Lihat semua {reviewCount} ulasan
                  </MButton>
                ) : null}
              </>
            )}
          </div>
          <AllReviewsSheet list={all} open={!isDesktop && showAll} onOpenChange={setShowAll} />
        </div>
      )}
    </section>
  );
}
