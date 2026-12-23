"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  StarIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCell, AdminRow, AdminTable, adminContentClass, panelClass } from "@/components/desktop/admin-ui";
import { DesktopPagination } from "@/components/desktop/pagination";
import { DesktopSelect } from "@/components/desktop/select";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { EmptyState, ErrorState, Stars } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ActiveSearch, useClampPage, usePagedParams } from "@/features/admin-orders";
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

const RATINGS = ["semua", "5", "4", "3", "2", "1"] as const;
type RatingFilter = (typeof RATINGS)[number];
const RATING_OPTIONS = RATINGS.map((value) => ({ value, label: value === "semua" ? "Semua" : `${value} bintang` }));

const COLUMNS = "2.6fr 1.1fr clamp(96px,8.4vw,120px) clamp(136px,calc(44.2vw - 336px),300px)";
const HEAD = [
  "Ulasan",
  "Produk",
  "Status",
  <span key="aksi" className="block text-right">
    Aksi
  </span>,
];

const fieldClass =
  "relative flex h-11 items-center gap-1.5 rounded-[10px] border-[1.5px] border-ink-300 bg-white px-3 text-[13px] text-ink-900";
const selectClass = "min-w-0 border-ink-300 font-normal";
const actionClass =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] bg-white px-4 text-[13px] font-bold lg:h-10 lg:disabled:opacity-60";

function readFilter(value: string | null): Filter {
  return TABS.find((t) => t.value === value)?.value ?? "semua";
}

function readSort(value: string | null): Sort {
  return SORTS.find((s) => s.value === value)?.value ?? "terbaru";
}

function readRating(value: string | null): RatingFilter {
  return RATINGS.find((r) => r === value) ?? "semua";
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

type ReviewItemProps = {
  review: Review;
  onReply: () => void;
  onStatus: (status: Review["status"]) => void;
  pending: boolean;
};

function ModerationNote({ review }: { review: Review }) {
  if (review.status !== "tersembunyi" || !review.moderatedAt) return null;
  return (
    <div className="flex items-start gap-2">
      <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-500" strokeWidth={2} />
      <p className="text-xs leading-normal text-ink-500">
        Disembunyikan oleh pengelola · {formatDateTime(review.moderatedAt)}
      </p>
    </div>
  );
}

function ReviewActions({ review, onReply, onStatus, pending, className }: ReviewItemProps & { className: string }) {
  const hidden = review.status === "tersembunyi";
  return (
    <div className={className}>
      {hidden ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => onStatus("tampil")}
          className={cn(actionClass, "border-brand-600 text-brand-700")}
        >
          <EyeIcon className="size-[18px] lg:size-4" strokeWidth={2} />
          Tampilkan
        </button>
      ) : (
        <>
          <button type="button" onClick={onReply} className={cn(actionClass, "border-brand-600 text-brand-700")}>
            {review.ownerReply ? (
              <PencilLineIcon className="size-[18px] lg:size-4" strokeWidth={2} />
            ) : (
              <ReplyIcon className="size-[18px] lg:size-4" strokeWidth={2} />
            )}
            {review.ownerReply ? "Ubah balasan" : "Balas"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => onStatus("tersembunyi")}
            className={cn(actionClass, "border-error-border text-error")}
          >
            <EyeOffIcon className="size-[18px] lg:size-4" strokeWidth={2} />
            Sembunyikan
          </button>
        </>
      )}
    </div>
  );
}

function ReviewRow(props: ReviewItemProps) {
  const { review } = props;
  const hidden = review.status === "tersembunyi";
  return (
    <AdminRow className={cn(rowClass, hidden && "bg-[#F7F9FB]")}>
      <AdminCell className="flex gap-3">
        <Initial
          name={review.authorName}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[15px] font-bold text-brand-700"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className={rowMetaClass}>
            <p className="font-bold break-words">{review.authorName}</p>
            <Stars value={review.rating} label={`Rating ${review.rating} dari 5`} />
            <p className="text-xs leading-[1.35] text-ink-500">{formatDateTime(review.createdAt)}</p>
          </div>
          {review.comment ? (
            <p className={cn("leading-normal break-words whitespace-pre-line", hidden && "text-ink-500")}>{review.comment}</p>
          ) : null}
          <ReviewPhotoStrip photos={review.photos} thumbClassName="size-[72px]" className="mt-0.5" muted={hidden} />
          {review.ownerReply && !hidden ? <OwnerReply reply={review.ownerReply} repliedAt={review.repliedAt} /> : null}
          <ModerationNote review={review} />
        </div>
      </AdminCell>
      <AdminCell className="font-medium break-words">{review.productName}</AdminCell>
      <AdminCell>
        <StatusBadge status={review.status} />
      </AdminCell>
      <AdminCell>
        <ReviewActions {...props} className="flex flex-wrap justify-end gap-2" />
      </AdminCell>
    </AdminRow>
  );
}

const rowClass = "items-start py-[18px]";
const rowMetaClass = "flex flex-wrap items-center gap-x-2.5 gap-y-1";
const cardClass = "flex flex-col gap-2 border-b border-ink-200 bg-white p-3";
const averageClass = "flex items-center gap-2.5 border-b border-info-border bg-info-soft px-3 py-2.5 lg:hidden";
const averageTextClass = "flex-1 text-[13px] font-medium text-brand-700";
const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

function ReviewRowsSkeleton() {
  return (
    <div role="status" className="flex flex-col">
      <span className="sr-only">Memuat ulasan</span>
      <ReviewsTable>
        {SKELETON_ROWS.map((i) => (
          <AdminRow key={i} className={rowClass}>
            <AdminCell className="flex gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={rowMetaClass}>
                  <SkeletonText className="w-28" />
                  <Skeleton className="h-3.5 w-[76px]" />
                  <SkeletonText className="w-32 text-xs leading-[1.35]" />
                </div>
                <SkeletonText className="leading-normal" bar="w-4/5" />
              </div>
            </AdminCell>
            <AdminCell>
              <SkeletonText bar="w-4/5" />
            </AdminCell>
            <AdminCell>
              <Skeleton className="h-[19px] w-14" />
            </AdminCell>
            <AdminCell className="flex flex-wrap justify-end gap-2">
              <Skeleton className="h-10 w-[91px] rounded-[10px]" />
              <Skeleton className="h-10 w-[140px] rounded-[10px]" />
            </AdminCell>
          </AdminRow>
        ))}
      </ReviewsTable>
      <div className="lg:hidden">
        {SKELETON_ROWS.map((i) => (
          <div key={i} className={cardClass}>
            <div className="flex items-center gap-2">
              <SkeletonText className="flex-1 text-xs" bar="w-40" />
              <Skeleton className="h-[19px] w-14" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <SkeletonText className="text-[13px]" bar="w-28" />
                <SkeletonText className="text-[11px]" bar="w-32" />
              </div>
              <Skeleton className="h-[13px] w-[70px]" />
            </div>
            <SkeletonText className="text-sm leading-normal" lines={2} />
            <div className="flex gap-2">
              <Skeleton className="h-11 w-24 rounded-[10px]" />
              <Skeleton className="h-11 w-36 rounded-[10px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Jarak antar kolom tabel ulasan 20px, lebih lebar dari tabel admin lain. */
function ReviewsTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="hidden lg:block lg:[&_[role=row]]:gap-5">
      <AdminTable label="Daftar ulasan" columns={COLUMNS} head={HEAD}>
        {children}
      </AdminTable>
    </div>
  );
}

function StatCard({
  icon: Icon,
  iconClass,
  label,
  value,
  valueClass,
  note,
}: {
  icon: LucideIcon;
  iconClass: string;
  label: string;
  value: React.ReactNode;
  valueClass?: string;
  note: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3.5 rounded-[12px] border border-ink-200 bg-white px-[18px] py-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-brand-50">
        <Icon className={cn("size-[22px]", iconClass)} strokeWidth={2} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-[13px] leading-[1.35] font-medium text-ink-500">{label}</p>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className={cn("text-2xl leading-[1.35] font-bold text-ink-900", valueClass)}>{value}</span>
          <span className="text-xs leading-[1.35] text-ink-500">{note}</span>
        </div>
      </div>
    </div>
  );
}

function ReviewStats({ enabled }: { enabled: boolean }) {
  const trpc = useTRPC();
  const { data, isError } = useQuery(trpc.admin.reviews.stats.queryOptions(undefined, { enabled }));
  const show = (value: number | string | undefined) =>
    value ?? (isError ? "-" : <Skeleton className="inline-block h-6 w-8 align-middle" />);
  return (
    <section aria-label="Ringkasan ulasan" className="hidden gap-4 lg:flex">
      <StatCard
        icon={StarIcon}
        iconClass="fill-star text-star"
        label="Rata-rata rating"
        value={show(data && (data.ratingAvg === null ? "-" : formatRating(data.ratingAvg)))}
        note="dari ulasan tampil"
      />
      <StatCard
        icon={EyeIcon}
        iconClass="text-brand-600"
        label="Ulasan tampil"
        value={show(data?.tampil)}
        note={data ? `dari ${data.semua} ulasan` : isError ? "" : <SkeletonText className="w-20" />}
      />
      <StatCard
        icon={ReplyIcon}
        iconClass="text-brand-600"
        label="Belum dibalas"
        value={show(data?.belum_dibalas)}
        valueClass={data?.belum_dibalas ? "text-warning" : undefined}
        note="perlu dibalas"
      />
      <StatCard
        icon={EyeOffIcon}
        iconClass="text-ink-500"
        label="Tersembunyi"
        value={show(data?.tersembunyi)}
        note="oleh pengelola"
      />
    </section>
  );
}

function ReviewCard(props: ReviewItemProps) {
  const { review } = props;
  const hidden = review.status === "tersembunyi";
  return (
    <li className={cardClass}>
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
      <ModerationNote review={review} />
      <ReviewActions {...props} className="flex gap-2" />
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
      <BottomSheet title="Balas ulasan" className="lg:rounded-[16px] lg:max-w-[600px] lg:p-6">
        {review ? (
          <div className="flex flex-col gap-3.5 px-4 pb-6 lg:gap-[18px] lg:overflow-y-auto lg:p-0">
            <div className="flex items-center gap-1">
              <p className="flex-1 text-[17px] font-bold text-ink-900 lg:text-xl lg:leading-[1.35]">Balas ulasan</p>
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
            <div className="flex gap-2.5 lg:justify-end">
              <MButton variant="outline" className="h-[52px] flex-1 lg:h-12 lg:flex-none lg:text-sm" onClick={onClose}>
                Batal
              </MButton>
              <MButton
                className="h-[52px] flex-[1.4] lg:h-12 lg:flex-none lg:text-sm"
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
  const { isDesktop, searchParams, setParams, page, pageSize } = usePagedParams(10);
  const filter = readFilter(searchParams.get("tab"));
  const sort = readSort(searchParams.get("urut"));
  const productId = searchParams.get("produk") ?? undefined;
  // Pilihan rating hanya ada di desktop, jadi di HP tidak boleh ikut menyaring diam-diam.
  const rating = isDesktop ? readRating(searchParams.get("rating")) : "semua";
  const q = searchParams.get("q") ?? "";
  const [searching, setSearching] = useState(Boolean(q));
  const [text, setText] = useState(q);
  const [replying, setReplying] = useState<Review | null>(null);
  const { setStatus } = useReviewActions();

  const list = useQuery(
    trpc.admin.reviews.list.queryOptions(
      {
        filter,
        sort,
        productId,
        rating: rating === "semua" ? undefined : Number(rating),
        q: q || undefined,
        page,
        pageSize,
      },
      { placeholderData: keepPreviousData },
    ),
  );
  const data = list.data;
  const loading = list.isPending || list.isPlaceholderData;
  const unfiltered = filter === "semua" && !productId && !q && rating === "semua";
  useClampPage(page, loading ? undefined : data?.pageCount, (next) => setParams({ page: next }));

  const setFilter = (updates: Parameters<typeof setParams>[0]) => setParams({ ...updates, page: null });
  const search = (next: string) => {
    setText(next);
    setFilter({ q: next || null });
  };
  const itemProps = (review: Review): ReviewItemProps => ({
    review,
    pending: setStatus.isPending && setStatus.variables?.id === review.id,
    onReply: () => setReplying(review),
    onStatus: (status) =>
      setStatus.mutate(
        { id: review.id, status },
        { onSuccess: () => toast.success(status === "tampil" ? "Ulasan ditampilkan" : "Ulasan disembunyikan") },
      ),
  });

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Ulasan"
        search={{ placeholder: "Cari ulasan, produk, atau pelanggan", defaultValue: q, onSearch: search }}
        right={
          <AdminHeaderAction
            label={searching ? "Tutup pencarian" : "Cari ulasan"}
            onClick={() => {
              if (searching) {
                search("");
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
          className="border-b border-ink-200 bg-white px-3 py-2 lg:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            search(text.trim());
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

      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <ReviewStats enabled={isDesktop} />

        <div
          role="tablist"
          aria-label="Status ulasan"
          className="cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white lg:shrink-0 lg:gap-[26px] lg:bg-transparent"
        >
          {TABS.map((t) => {
            const active = t.value === filter;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter({ tab: t.value === "semua" ? null : t.value })}
                className={cn(
                  "flex h-[46px] shrink-0 items-center border-b-[3px] px-3.5 text-sm whitespace-nowrap lg:h-auto lg:px-1 lg:py-3 lg:leading-[1.35]",
                  active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
                )}
              >
                <span>
                  {t.label}
                  {/* Selagi dimuat tempat angkanya tetap ada, jadi tab di sebelahnya tidak bergeser. */}
                  <span className={cn("lg:hidden", !data && "invisible")}> {data?.counts[t.value] ?? 0}</span>
                  <span className={cn("hidden lg:inline", !data && "invisible")}> ({data?.counts[t.value] ?? 0})</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <DesktopSelect
            label="Produk"
            prefix="Produk"
            icon={<FilterIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />}
            value={productId ?? ""}
            options={[
              { value: "", label: "Semua produk" },
              ...(data?.productOptions ?? []).map((p) => ({ value: p.id, label: p.name })),
            ]}
            onChange={(value) => setFilter({ produk: value || null })}
            className={cn(selectClass, "w-[220px] xl:w-[280px]")}
          />
          <DesktopSelect
            label="Rating"
            prefix="Rating"
            value={rating}
            options={RATING_OPTIONS}
            onChange={(value) => setFilter({ rating: value === "semua" ? null : value })}
            className={selectClass}
          />
          <DesktopSelect
            label="Urutkan"
            prefix="Urutkan"
            value={sort}
            options={SORTS}
            onChange={(value) => setFilter({ urut: value === "terbaru" ? null : value })}
            className={selectClass}
          />
          <p className="ml-auto max-w-[320px] min-w-[120px] text-right text-xs leading-[1.35] text-ink-500">
            Ulasan tersembunyi tidak tampil di detail produk dan tidak dihitung dalam rata-rata.
          </p>
        </div>

        <ActiveSearch q={q} onClear={() => search("")} />

        <div className="flex gap-2 border-b border-ink-200 bg-white px-3 py-2.5 lg:hidden">
          <label className={cn(fieldClass, "min-w-0 flex-1")}>
            <FilterIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />
            <span className="flex-1 truncate">
              {data?.productOptions.find((p) => p.id === productId)?.name ?? "Semua produk"}
            </span>
            <ChevronDownIcon className="size-4 shrink-0 text-ink-500" strokeWidth={2} />
            <select
              aria-label="Filter produk"
              value={productId ?? ""}
              onChange={(e) => setFilter({ produk: e.target.value || null })}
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
              onChange={(e) => setFilter({ urut: e.target.value === "terbaru" ? null : e.target.value })}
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
          <div className={averageClass}>
            {data.ratingAvg !== null ? (
              <>
                <Stars
                  value={data.ratingAvg}
                  label={`Rata-rata toko ${formatRating(data.ratingAvg)} dari 5`}
                  className="size-3.5"
                />
                <p className={averageTextClass}>
                  Rata-rata {formatRating(data.ratingAvg)} dari {data.reviewCount} ulasan tampil
                </p>
              </>
            ) : (
              <p className={averageTextClass}>Belum ada ulasan tampil</p>
            )}
          </div>
        ) : list.isPending ? (
          <div className={averageClass}>
            <Skeleton className="h-3.5 w-[76px]" />
            <SkeletonText className={averageTextClass} bar="w-48" />
          </div>
        ) : null}

        <div className="flex flex-1 flex-col lg:flex-none">
          {loading ? (
            <ReviewRowsSkeleton />
          ) : list.isError ? (
            <ErrorState description={list.error.message} onRetry={() => list.refetch()} className={cn(panelClass, "lg:py-14")} />
          ) : list.data.items.length === 0 ? (
            <EmptyState
              icon={MessageSquareIcon}
              title={unfiltered ? "Belum ada ulasan" : "Tidak ada ulasan yang cocok"}
              description={
                unfiltered
                  ? "Ulasan pelanggan dari pesanan selesai akan muncul di sini."
                  : "Coba ubah tab, filter, atau kata kunci."
              }
              className={cn(panelClass, "lg:py-14")}
            />
          ) : (
            <>
              <ReviewsTable>
                {list.data.items.map((review) => (
                  <ReviewRow key={review.id} {...itemProps(review)} />
                ))}
              </ReviewsTable>
              <ul className="lg:hidden">
                {list.data.items.map((review) => (
                  <ReviewCard key={review.id} {...itemProps(review)} />
                ))}
              </ul>
            </>
          )}
        </div>
        {data ? (
          <DesktopPagination
            page={page}
            pageCount={data.pageCount}
            onPageChange={(next) => setParams({ page: next === 1 ? null : next })}
          />
        ) : null}
      </div>

      <ReplySheet key={replying?.id ?? "none"} review={replying} onClose={() => setReplying(null)} />
    </div>
  );
}
