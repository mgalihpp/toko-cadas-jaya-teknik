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

export function OrderItemReview({ code, item }: { code: string; item: Item }) {
  if (!item.review) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-warning-border bg-[#fffbef] p-3.5">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-bold text-ink-900">Bagaimana kualitas produk ini?</p>
            <p className="text-xs leading-[1.45] text-ink-500">Ulasanmu membantu pembeli lain memilih alat yang tepat.</p>
          </div>
          <Stars value={0} label="Belum diberi rating" className="size-4" />
        </div>
        <MLink href={`/pesanan/${code}/ulasan/${item.id}`} variant="outline" size="sm" block>
          <StarIcon className="size-[18px]" strokeWidth={2} />
          Beri ulasan
        </MLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-ink-50 p-3.5">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-[3px] text-[11px] leading-[1.2] font-bold whitespace-nowrap text-success">
          <CheckIcon className="size-3" strokeWidth={2.4} aria-hidden />
          Sudah diulas
        </span>
        <p className="ml-auto text-xs text-ink-500">Diulas pada {formatDate(item.review.createdAt)}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <div className="flex flex-1 items-center gap-2">
          <Stars value={item.review.rating} label={`Rating ${item.review.rating} dari 5`} className="size-4" />
          <p className="text-[13px] font-bold text-ink-900">{item.review.rating} dari 5</p>
        </div>
        {item.slug ? (
          <Link href={`/produk/${item.slug}#ulasan`} className="flex min-h-11 items-center px-1 text-[13px] font-bold text-brand-600">
            Lihat ulasan
          </Link>
        ) : null}
      </div>
    </div>
  );
}
