"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import {
  ChevronDownIcon,
  EyeIcon,
  EyeOffIcon,
  FilterIcon,
  InfoIcon,
  MessageSquareIcon,
  PencilLineIcon,
  ReplyIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { EmptyState, ErrorState, Stars } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchParamState } from "@/features/admin-orders";
import { Initial, OwnerReply, REVIEW_TEXT_MAX, ReviewPhotoStrip, replyInput } from "@/features/reviews";
import { formatDateTime, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/api/root";
import { useTRPC } from "@/trpc/client";

type ListInput = inferRouterInputs<AppRouter>["admin"]["reviews"]["list"];
type Filter = NonNullable<ListInput["filter"]>;
type Sort = NonNullable<ListInput["sort"]>;
type Review = inferRouterOutputs<AppRouter>["admin"]["reviews"]["list"]["items"][number];

const TABS: { value: Filter; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "tampil", label: "Tampil" },
  { value: "tersembunyi", label: "Tersembunyi" },
  { value: "belum_dibalas", label: "Belum dibalas" },
];

const SORTS: { value: Sort; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "terlama", label: "Terlama" },
];

const fieldClass =
  "relative flex h-11 items-center gap-1.5 rounded-[10px] border-[1.5px] border-ink-300 bg-white px-3 text-[13px] text-ink-900";
const actionClass =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] bg-white px-4 text-[13px] font-bold";

function readFilter(value: string | null): Filter {
  return TABS.find((t) => t.value === value)?.value ?? "semua";
}

function readSort(value: string | null): Sort {
  return SORTS.find((s) => s.value === value)?.value ?? "terbaru";
}

function useReviewActions() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: trpc.admin.reviews.pathKey() }),
      queryClient.invalidateQueries({ queryKey: trpc.reviews.pathKey() }),
      queryClient.invalidateQueries({ queryKey: trpc.catalog.productBySlug.queryKey() }),
    ]);
  const onError = (error: { message: string }) => toast.error(error.message || "Aksi gagal, coba lagi");
  return {
    reply: useMutation(trpc.admin.reviews.reply.mutationOptions({ onSuccess: refresh, onError })),
    setStatus: useMutation(trpc.admin.reviews.setStatus.mutationOptions({ onSuccess: refresh, onError })),
  };
}

function StatusBadge({ status }: { status: Review["status"] }) {
  return status === "tampil" ? (
    <span className="inline-flex rounded-md bg-success-soft px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-success">
      Tampil
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md bg-ink-100 px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-ink-600">
      <EyeOffIcon className="size-3" strokeWidth={2} aria-hidden />
      Tersembunyi
    </span>
  );
}

function ReviewCard({
  review,
  onReply,
  onStatus,
  pending,
}: {
  review: Review;
  onReply: () => void;
  onStatus: (status: Review["status"]) => void;
  pending: boolean;
}) {
  const hidden = review.status === "tersembunyi";
  return (
    <li className="flex flex-col gap-2 border-b border-ink-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <p className="flex-1 truncate text-xs font-medium text-ink-500">{review.productName}</p>
        <StatusBadge status={review.status} />
      </div>
      <div className="flex items-center gap-2">
        <Initial
          name={review.authorName}
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-[13px] font-bold text-ink-900">{review.authorName}</p>
          <p className="text-[11px] text-ink-500">{formatDateTime(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} label={`Rating ${review.rating} dari 5`} className="size-[13px]" />
      </div>
      {review.comment ? (
        <p className={cn("text-sm leading-normal whitespace-pre-line", hidden ? "text-ink-500" : "text-ink-900")}>
          {review.comment}
        </p>
      ) : null}
      <ReviewPhotoStrip photos={review.photos} thumbClassName="size-14" muted={hidden} />
      {review.ownerReply && !hidden ? <OwnerReply reply={review.ownerReply} repliedAt={review.repliedAt} /> : null}
      {hidden && review.moderatedAt ? (
        <div className="flex items-start gap-2">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-500" strokeWidth={2} />
          <p className="text-xs leading-normal text-ink-500">
            Disembunyikan oleh pengelola · {formatDateTime(review.moderatedAt)}
          </p>
        </div>
      ) : null}
      <div className="flex gap-2">
        {hidden ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => onStatus("tampil")}
            className={cn(actionClass, "border-brand-600 text-brand-700")}
          >
            <EyeIcon className="size-[18px]" strokeWidth={2} />
            Tampilkan
          </button>
        ) : (
          <>
            <button type="button" onClick={onReply} className={cn(actionClass, "border-brand-600 text-brand-700")}>
              {review.ownerReply ? (
                <PencilLineIcon className="size-[18px]" strokeWidth={2} />
              ) : (
                <ReplyIcon className="size-[18px]" strokeWidth={2} />
              )}
              {review.ownerReply ? "Ubah balasan" : "Balas"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => onStatus("tersembunyi")}
              className={cn(actionClass, "border-error-border text-error")}
            >
              <EyeOffIcon className="size-[18px]" strokeWidth={2} />
              Sembunyikan
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function ReplySheet({ review, onClose }: { review: Review | null; onClose: () => void }) {
  const { reply } = useReviewActions();
  const [text, setText] = useState(review?.ownerReply ?? "");
  const parsed = review ? replyInput.safeParse({ id: review.id, reply: text }) : null;
  const error = text.length > 0 && parsed && !parsed.success ? parsed.error.issues[0]?.message : null;

  return (
    <SheetRoot open={review !== null} onOpenChange={(open) => !open && onClose()}>
      <BottomSheet title="Balas ulasan">
        {review ? (
          <div className="flex flex-col gap-3.5 px-4 pb-6">
            <div className="flex items-center gap-1">
              <p className="flex-1 text-[17px] font-bold text-ink-900">Balas ulasan</p>
              <SheetClose aria-label="Tutup" className="flex size-11 items-center justify-center rounded-full text-ink-500">
                <XIcon className="size-[22px]" strokeWidth={1.8} />
              </SheetClose>
            </div>
            <div className="flex flex-col gap-1.5 rounded-[10px] bg-ink-50 p-3">
              <div className="flex items-center gap-2">
                <Initial
                  name={review.authorName}
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700"
                />
                <p className="flex-1 truncate text-[13px] font-bold text-ink-900">{review.authorName}</p>
                <Stars value={review.rating} label={`Rating ${review.rating} dari 5`} className="size-[13px]" />
              </div>
              <p className="text-xs font-medium text-ink-500">{review.productName}</p>
              {review.comment ? <p className="text-sm leading-normal text-ink-900">{review.comment}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="balasan" className="text-sm font-bold text-ink-900">
                Balasan toko
              </label>
              <textarea
                id="balasan"
                rows={4}
                autoFocus
                value={text}
                aria-invalid={Boolean(error)}
                onChange={(e) => setText(e.target.value)}
                className={cn(
                  "w-full resize-none rounded-[10px] border-[1.5px] bg-white p-3 text-sm leading-normal text-ink-900 outline-none focus:shadow-[0_0_0_3px_var(--color-brand-100)]",
                  error ? "border-error" : "border-ink-300 focus:border-brand-600",
                )}
              />
              <div className="flex items-center gap-2">
                <p className={cn("flex-1 text-xs", error ? "font-medium text-error" : "text-ink-500")}>
                  {error ?? "Setiap ulasan bisa dibalas sekali. Balasan akan muncul di halaman produk."}
                </p>
                <p className={cn("text-xs font-medium", text.length > REVIEW_TEXT_MAX ? "text-error" : "text-ink-500")}>
                  {text.length}/{REVIEW_TEXT_MAX}
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <MButton variant="outline" className="h-[52px] flex-1" onClick={onClose}>
                Batal
              </MButton>
              <MButton
                className="h-[52px] flex-[1.4]"
                disabled={!parsed?.success}
                loading={reply.isPending}
                onClick={() =>
                  parsed?.success &&
                  reply.mutate(parsed.data, {
                    onSuccess: () => {
                      toast.success("Balasan disimpan");
                      onClose();
                    },
                  })
                }
              >
                Simpan balasan
              </MButton>
            </div>
          </div>
        ) : null}
      </BottomSheet>
    </SheetRoot>
  );
}

export function ReviewModeration() {
  const trpc = useTRPC();
  const { searchParams, setParams } = useSearchParamState();
  const filter = readFilter(searchParams.get("tab"));
  const sort = readSort(searchParams.get("urut"));
  const productId = searchParams.get("produk") ?? undefined;
  const q = searchParams.get("q") ?? "";
  const [searching, setSearching] = useState(Boolean(q));
  const [text, setText] = useState(q);
  const [replying, setReplying] = useState<Review | null>(null);
  const { setStatus } = useReviewActions();

  const list = useQuery(
    trpc.admin.reviews.list.queryOptions({ filter, sort, productId, q: q || undefined, pageSize: 100 })
  );
  const data = list.data;

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Ulasan"
        right={
          <AdminHeaderAction
            label={searching ? "Tutup pencarian" : "Cari ulasan"}
            onClick={() => {
              if (searching) {
                setText("");
                setParams({ q: null });
              }
              setSearching((s) => !s);
            }}
          >
            {searching ? <XIcon className="size-6" strokeWidth={1.8} /> : <SearchIcon className="size-6" strokeWidth={1.8} />}
          </AdminHeaderAction>
        }
      />
      {searching ? (
        <form
          role="search"
          className="border-b border-ink-200 bg-white px-3 py-2"
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ q: text.trim() || null });
          }}
        >
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus
              type="search"
              aria-label="Cari ulasan"
              placeholder="Cari komentar, pelanggan, atau produk"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </form>
      ) : null}

      <div role="tablist" aria-label="Status ulasan" className="cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white">
        {TABS.map((t) => {
          const active = t.value === filter;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams({ tab: t.value === "semua" ? null : t.value })}
              className={cn(
                "flex h-[46px] shrink-0 items-center border-b-[3px] px-3.5 text-sm whitespace-nowrap",
                active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
              )}
            >
              {t.label}
              {data ? ` ${data.counts[t.value]}` : ""}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 border-b border-ink-200 bg-white px-3 py-2.5">
        <label className={cn(fieldClass, "min-w-0 flex-1")}>
          <FilterIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />
          <span className="flex-1 truncate">
            {data?.productOptions.find((p) => p.id === productId)?.name ?? "Semua produk"}
          </span>
          <ChevronDownIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />
          <select
            aria-label="Filter produk"
            value={productId ?? ""}
            onChange={(e) => setParams({ produk: e.target.value || null })}
            className="absolute inset-0 opacity-0"
          >
            <option value="">Semua produk</option>
            {data?.productOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className={fieldClass}>
          {SORTS.find((s) => s.value === sort)?.label}
          <ChevronDownIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />
          <select
            aria-label="Urutkan ulasan"
            value={sort}
            onChange={(e) => setParams({ urut: e.target.value === "terbaru" ? null : e.target.value })}
            className="absolute inset-0 opacity-0"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {data ? (
        <div className="flex items-center gap-2.5 border-b border-info-border bg-info-soft px-3 py-2.5">
          {data.ratingAvg !== null ? (
            <>
              <Stars
                value={data.ratingAvg}
                label={`Rata-rata toko ${formatRating(data.ratingAvg)} dari 5`}
                className="size-3.5"
              />
              <p className="flex-1 text-[13px] font-medium text-brand-700">
                Rata-rata {formatRating(data.ratingAvg)} dari {data.reviewCount} ulasan tampil
              </p>
            </>
          ) : (
            <p className="flex-1 text-[13px] font-medium text-brand-700">Belum ada ulasan tampil</p>
          )}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col">
        {list.isPending ? (
          <div role="status" className="flex flex-col">
            <span className="sr-only">Memuat ulasan</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2 border-b border-ink-200 bg-white p-3">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : list.isError ? (
          <ErrorState description={list.error.message} onRetry={() => list.refetch()} />
        ) : list.data.items.length === 0 ? (
          <EmptyState
            icon={MessageSquareIcon}
            title={filter === "semua" && !productId && !q ? "Belum ada ulasan" : "Tidak ada ulasan yang cocok"}
            description={
              filter === "semua" && !productId && !q
                ? "Ulasan pelanggan dari pesanan selesai akan muncul di sini."
                : "Coba ubah tab, produk, atau kata kunci."
            }
          />
        ) : (
          <ul>
            {list.data.items.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                pending={setStatus.isPending && setStatus.variables?.id === review.id}
                onReply={() => setReplying(review)}
                onStatus={(status) =>
                  setStatus.mutate(
                    { id: review.id, status },
                    {
                      onSuccess: () =>
                        toast.success(status === "tampil" ? "Ulasan ditampilkan" : "Ulasan disembunyikan"),
                    },
                  )
                }
              />
            ))}
          </ul>
        )}
      </div>

      <ReplySheet key={replying?.id ?? "none"} review={replying} onClose={() => setReplying(null)} />
    </div>
  );
}
