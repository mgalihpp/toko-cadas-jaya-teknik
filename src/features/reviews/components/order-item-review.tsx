"use client";

import { CheckIcon, StarIcon } from "lucide-react";
import Link from "next/link";
import { MLink } from "@/components/mobile/m-button";
import { Stars } from "@/components/shared";
import { formatDate } from "@/lib/format";

type Item = {
  id: string;
  slug: string | null;
  review: { rating: number; createdAt: Date } | null;
};

export function OrderItemReview({
  code,
  item,
  onReview,
}: {
  code: string;
  item: Item;
  /** Buka form di tempat (modal desktop). Tanpa ini tautan membuka halaman ulasan. */
  onReview?: () => void;
}) {
  if (!item.review) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-warning-border bg-[#fffbef] p-3.5 lg:flex-row lg:items-center lg:gap-2.5 lg:rounded-[10px] lg:px-3 lg:py-2.5">
        <div className="flex items-start gap-3 lg:flex-1 lg:flex-row-reverse lg:items-center lg:gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-bold text-ink-900 lg:text-[13px] lg:leading-[1.35] lg:font-medium">
              Bagaimana kualitas produk ini?
            </p>
            <p className="text-xs leading-[1.45] text-ink-500 lg:hidden">
              Ulasanmu membantu pembeli lain memilih alat yang tepat.
            </p>
          </div>
          <Stars value={0} label="Belum diberi rating" className="size-4" />
        </div>
        <MLink
          href={`/pesanan/${code}/ulasan/${item.id}`}
          variant="outline"
          size="sm"
          block
          className="lg:w-auto lg:shrink-0 lg:gap-1.5"
          onClick={(e) => {
            if (!onReview || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onReview();
          }}
        >
          <StarIcon className="size-[18px]" strokeWidth={2} />
          Beri ulasan
        </MLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-ink-50 p-3.5 lg:flex-row lg:items-center lg:rounded-[10px] lg:px-3 lg:py-2.5">
      <div className="flex items-center gap-2 lg:contents">
        <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-[3px] text-[11px] leading-[1.2] font-bold whitespace-nowrap text-success lg:rounded-sm">
          <CheckIcon className="size-3" strokeWidth={2.4} aria-hidden />
          Sudah diulas
        </span>
        <p className="ml-auto text-xs text-ink-500 lg:order-2 lg:ml-0 lg:flex-1 lg:leading-[1.35]">
          Diulas pada {formatDate(item.review.createdAt)}
        </p>
      </div>
      <div className="flex items-center gap-2.5 lg:contents">
        <div className="flex flex-1 items-center gap-2 lg:order-1 lg:flex-none">
          <Stars value={item.review.rating} label={`Rating ${item.review.rating} dari 5`} className="size-4 lg:size-3.5" />
          <p className="text-[13px] font-bold text-ink-900 lg:hidden">{item.review.rating} dari 5</p>
        </div>
        {item.slug ? (
          <Link
            href={`/produk/${item.slug}#ulasan`}
            className="flex min-h-11 items-center px-1 text-[13px] font-bold text-brand-600 lg:order-3 lg:min-h-0 lg:px-0 lg:leading-[1.35] lg:hover:underline"
          >
            Lihat ulasan
          </Link>
        ) : null}
      </div>
    </div>
  );
}
