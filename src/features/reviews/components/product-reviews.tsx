"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import { MessageSquareIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { Stars } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/api/root";
import { useTRPC } from "@/trpc/client";
import { Initial, OwnerReply } from "./owner-reply";
import { ReviewPhotoStrip } from "./review-photo-strip";

type PublicReview = inferRouterOutputs<AppRouter>["reviews"]["listByProduct"]["items"][number];

const PREVIEW_LIMIT = 2;

function ReviewItem({ review, className }: { review: PublicReview; className?: string }) {
  return (
    <li className={cn("flex gap-2.5", className)}>
      <Initial name={review.authorName} />
      <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <div className="flex items-center gap-2">
          <p className="flex-1 text-[13px] font-medium text-ink-900">{review.authorName}</p>
          <p className="text-xs text-ink-500">{formatDate(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} label={`Rating ${review.rating} dari 5`} className="size-[13px]" />
        {review.comment ? (
          <p className="text-sm leading-normal whitespace-pre-line text-ink-900">{review.comment}</p>
        ) : null}
        <ReviewPhotoStrip photos={review.photos} />
        {review.ownerReply ? <OwnerReply reply={review.ownerReply} repliedAt={review.repliedAt} /> : null}
      </div>
    </li>
  );
}

function AllReviewsSheet({
  productId,
  open,
  onOpenChange,
}: {
  productId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const trpc = useTRPC();
  const list = useInfiniteQuery(
    trpc.reviews.listByProduct.infiniteQueryOptions(
      { productId, limit: 10 },
      { enabled: open, getNextPageParam: (page) => page.nextCursor }
    )
  );
  const reviews = list.data?.pages.flatMap((p) => p.items) ?? [];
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
          {list.isPending ? (
            <Skeleton className="h-24 rounded-[10px]" />
          ) : (
            <ul className="flex flex-col gap-3">
              {reviews.map((review, i) => (
                <ReviewItem key={review.id} review={review} className={i > 0 ? "border-t border-ink-200 pt-3" : undefined} />
              ))}
            </ul>
          )}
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
  const [open, setOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const preview = useQuery(
    trpc.reviews.listByProduct.queryOptions(
      { productId, limit: PREVIEW_LIMIT },
      { enabled: reviewCount > 0 }
    )
  );
  const ready = reviewCount === 0 || preview.isSuccess;
  useEffect(() => {
    if (ready && window.location.hash === "#ulasan") sectionRef.current?.scrollIntoView();
  }, [ready]);

  return (
    <section ref={sectionRef} id="ulasan" aria-labelledby="penilaian-produk" className="flex scroll-mt-14 flex-col gap-3 bg-white p-3">
      <div className="flex items-center">
        <h2 id="penilaian-produk" className="flex-1 text-base font-bold text-ink-900">
          Penilaian produk
        </h2>
        {reviewCount > 0 ? (
          <button type="button" onClick={() => setOpen(true)} className="text-[13px] font-bold text-brand-600">
            Lihat semua
          </button>
        ) : null}
      </div>

      {reviewCount === 0 || ratingAvg === null ? (
        <div className="flex flex-col items-center gap-1.5 rounded-[10px] bg-ink-50 px-3 py-[18px] text-center">
          <MessageSquareIcon className="size-8 text-ink-400" strokeWidth={1.6} />
          <p className="text-[15px] font-bold text-ink-900">Belum ada ulasan</p>
          <p className="max-w-[280px] text-[13px] text-ink-500">
            Ulasan muncul setelah pembeli menyelesaikan pesanan produk ini.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-[10px] bg-ink-50 p-3">
            <p className="text-[30px] leading-none font-bold text-ink-900">
              {formatRating(ratingAvg)}
              <span className="text-sm font-medium text-ink-500">/5</span>
            </p>
            <div className="flex flex-col gap-1">
              <Stars
                value={ratingAvg}
                label={`Rating rata-rata ${formatRating(ratingAvg)} dari 5`}
                className="size-4"
              />
              <p className="text-xs text-ink-500">{reviewCount} ulasan dari pembeli</p>
            </div>
          </div>
          {preview.isPending ? (
            <Skeleton className="h-20 rounded-[10px]" />
          ) : (
            <ul className="flex flex-col gap-3">
              {(preview.data?.items ?? []).map((review, i) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  className={i > 0 ? "border-t border-ink-200 pt-3" : undefined}
                />
              ))}
            </ul>
          )}
          {reviewCount > PREVIEW_LIMIT ? (
            <MButton variant="outline" size="sm" block onClick={() => setOpen(true)}>
              Lihat semua {reviewCount} ulasan
            </MButton>
          ) : null}
          <AllReviewsSheet productId={productId} open={open} onOpenChange={setOpen} />
        </>
      )}
    </section>
  );
}
