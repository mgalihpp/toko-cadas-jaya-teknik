"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleAlertIcon, InfoIcon, StarIcon, TriangleAlertIcon, WifiOffIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { MButton, MLink } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductThumb } from "@/features/cart";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useCreateReview } from "../hooks/use-reviews";
import { RATING_LABEL, REVIEW_TEXT_MAX, type ReviewPhotoInput, reviewInput } from "../schemas";
import { ReviewPhotosField, ReviewPhotosSkeleton } from "./review-photos-field";

function Header({ code }: { code?: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-0.5 border-b border-ink-200 bg-white px-1">
      <Link
        href={code ? `/pesanan/${code}` : "/pesanan"}
        aria-label="Tutup"
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-brand-700"
      >
        <XIcon className="size-[22px]" strokeWidth={1.8} />
      </Link>
      <h1 className="flex-1 text-[17px] leading-[1.35] font-bold text-ink-900">Tulis ulasan</h1>
    </header>
  );
}

function validate(orderItemId: string, rating: number, comment: string) {
  const result = reviewInput.safeParse({ orderItemId, rating: rating || undefined, comment });
  if (result.success) return { valid: true, rating: null, comment: null };
  const issue = (field: "rating" | "comment") =>
    result.error.issues.find((i) => i.path[0] === field)?.message ?? null;
  return { valid: false, rating: issue("rating"), comment: issue("comment") };
}

function PublishNote() {
  return (
    <div className="flex items-start gap-2">
      <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-500" strokeWidth={2} />
      <p className="text-xs leading-normal text-ink-500">
        Ulasan dan foto langsung tampil di halaman produk dengan nama yang disamarkan. Satu produk dalam pesanan hanya
        bisa diulas satu kali.
      </p>
    </div>
  );
}

const optional = <span className="font-normal text-ink-500">(opsional)</span>;

/** Hanya untuk HP. Di desktop form ini modal di atas detail pesanan yang punya kerangkanya sendiri. */
export function ReviewFormSkeleton({ code }: { code?: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col bg-white lg:hidden">
      <span className="sr-only">Memuat form ulasan</span>
      <Header code={code} />
      <div className="flex flex-col gap-[18px] px-4 pt-3 pb-[100px]">
        <div className="flex items-center gap-3 rounded-[10px] bg-ink-50 p-2.5">
          <Skeleton className="size-12 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <SkeletonText className="text-sm" bar="w-11/12" />
            <SkeletonText className="text-xs" bar="w-40" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold text-ink-900">Beri nilai produk</p>
          <div className="flex items-center justify-center gap-0.5" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className="flex size-12 items-center justify-center">
                <StarIcon className="size-10 fill-star-empty text-star-empty" strokeWidth={0} />
              </span>
            ))}
          </div>
          <p className="text-center text-sm font-medium text-ink-500">Pilih jumlah bintang</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-bold text-ink-900">Komentar {optional}</p>
          <Skeleton className="h-[132px] rounded-[10px]" />
          <p className="text-right text-xs font-medium text-ink-500">0/{REVIEW_TEXT_MAX}</p>
        </div>
        <ReviewPhotosSkeleton />
        <PublishNote />
      </div>
      <StickyBar>
        <Skeleton className="h-[52px] flex-1 rounded-[10px]" />
      </StickyBar>
    </div>
  );
}

/** Alasan ulasan pasti ditolak server, supaya di desktop langsung terlihat tanpa mengisi form dulu. */
function blockedReason(order: { code: string; status: string }, item: { productName: string; review: unknown }) {
  if (item.review) {
    return `${item.productName} pada pesanan ${order.code} sudah kamu ulas. Satu produk dalam pesanan hanya bisa diulas satu kali.`;
  }
  if (order.status !== "selesai") {
    return `Pesanan ${order.code} belum selesai. Ulasan bisa ditulis setelah pesanan selesai.`;
  }
  return null;
}

/**
 * Form ulasan: halaman penuh di HP, modal di desktop. Saat dibuka dari URL ulasan,
 * halamannya menampilkan detail pesanan di belakang modal.
 */
export function ReviewForm({ code, itemId, onClose }: { code: string; itemId: string; onClose?: () => void }) {
  const trpc = useTRPC();
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const order = useQuery(trpc.orders.byCode.queryOptions({ code }, { retry: false }));
  const create = useCreateReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<ReviewPhotoInput[]>([]);
  const [uploading, setUploading] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const scrollToError = useScrollToFormError();

  const close = onClose ?? (() => router.replace(`/pesanan/${code}`));

  if (order.isPending) return isDesktop ? null : <ReviewFormSkeleton code={code} />;

  const item = order.data?.items.find((i) => i.id === itemId);
  if (!order.data || !item) {
    // Di desktop, pesanan yang gagal dimuat sudah dijelaskan oleh halaman detail di belakangnya.
    if (isDesktop && !order.data) return null;
    const offline = order.isError && order.error.data?.code !== "NOT_FOUND";
    const missing = (
      <EmptyState
        icon={offline ? WifiOffIcon : TriangleAlertIcon}
        title={offline ? "Koneksi terputus" : "Produk tidak ditemukan"}
        description={
          offline
            ? "Data pesanan belum bisa dimuat. Periksa internet lalu coba lagi."
            : "Produk ini tidak ada di pesananmu."
        }
        action={
          offline ? (
            <MButton className="px-7" onClick={() => order.refetch()}>
              Coba lagi
            </MButton>
          ) : isDesktop ? (
            <MButton className="h-[46px] px-6" onClick={close}>
              Kembali ke pesanan
            </MButton>
          ) : (
            <MLink href="/pesanan" className="h-[46px] px-6">
              Lihat pesanan saya
            </MLink>
          )
        }
      />
    );
    if (isDesktop) {
      return (
        <SheetRoot open onOpenChange={(open) => !open && close()}>
          <BottomSheet title="Produk tidak ditemukan" className="lg:rounded-xl">
            {missing}
          </BottomSheet>
        </SheetRoot>
      );
    }
    return (
      <div className="flex flex-1 flex-col lg:hidden">
        <Header code={code} />
        {missing}
      </div>
    );
  }

  const errors = validate(itemId, rating, comment);
  const ratingError = attempted ? errors.rating : null;
  const commentError = attempted || comment.length > REVIEW_TEXT_MAX ? errors.comment : null;
  const invalid = attempted && (errors.rating || errors.comment);

  function submit() {
    setAttempted(true);
    if (!errors.valid) {
      scrollToError();
      return;
    }
    if (uploading) {
      toast.info("Tunggu foto selesai diunggah");
      return;
    }
    create.mutate({ orderItemId: itemId, rating, comment, photos }, {
      onSuccess: () => {
        toast.success("Ulasan terkirim");
        close();
      },
      onError: (error) => {
        const reason = error.data?.code;
        if (reason === "CONFLICT" || reason === "FORBIDDEN") setRejection(error.message);
        else toast.error(error.message || "Ulasan gagal dikirim, coba lagi");
      },
    });
  }

  const status = order.data.status === "selesai" ? "Selesai" : "Belum selesai";

  const blocked = rejection ?? (isDesktop && create.isIdle ? blockedReason(order.data, item) : null);

  const fields = (
    <>
      {invalid ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3">
          <CircleAlertIcon className="size-[22px] shrink-0 text-error" strokeWidth={2} />
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-bold text-error">Ulasan belum bisa dikirim</p>
            <p className="text-[13px] text-ink-900">Periksa pilihan bintang dan komentarmu.</p>
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-3 rounded-[10px] bg-ink-50 p-2.5">
        <ProductThumb src={item.image} alt="" className="size-12" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="line-clamp-2 text-sm font-medium text-ink-900">{item.productName}</p>
          <p className="text-xs text-ink-500">
            Pesanan {order.data.code} · {status}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-ink-900">Beri nilai produk</p>
        <div role="radiogroup" aria-label="Rating produk" className="flex items-center justify-center gap-0.5 lg:justify-start">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-label={`${n} bintang`}
              aria-checked={rating === n}
              onClick={() => setRating(n)}
              className="flex size-12 items-center justify-center lg:size-11"
            >
              <StarIcon
                aria-hidden
                strokeWidth={0}
                className={cn("size-10 lg:size-9", n <= rating ? "fill-star text-star" : "fill-star-empty text-star-empty")}
              />
            </button>
          ))}
        </div>
        <p className={cn("text-center text-sm lg:text-left lg:leading-[1.35]", rating ? "font-bold text-ink-900" : "font-medium text-ink-500")}>
          {rating ? `${rating} dari 5 · ${RATING_LABEL[rating]}` : "Pilih jumlah bintang"}
        </p>
        {ratingError ? (
          <p data-form-error className="text-[13px] font-medium text-error">
            {ratingError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="komentar" className="text-sm font-bold text-ink-900">
          Komentar {optional}
        </label>
        <textarea
          id="komentar"
          rows={commentError ? 7 : 5}
          value={comment}
          aria-invalid={Boolean(commentError)}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ceritakan kualitas produk dan pengalaman belanjamu"
          className={cn(
            "w-full resize-none rounded-[10px] border-[1.5px] bg-white p-3 text-sm leading-normal text-ink-900 outline-none placeholder:text-ink-500 focus:border-brand-600",
            commentError ? "border-error focus:border-error lg:h-[153px]" : "border-ink-300 lg:h-[111px]",
          )}
        />
        <div className="flex items-start gap-2">
          <p data-form-error={commentError ? "" : undefined} className="flex-1 text-[13px] font-medium text-error">
            {commentError}
          </p>
          <p
            className={cn(
              "text-xs",
              comment.length > REVIEW_TEXT_MAX ? "font-bold text-error" : "font-medium text-ink-500",
            )}
          >
            {comment.length}/{REVIEW_TEXT_MAX}
          </p>
        </div>
      </div>

      <ReviewPhotosField photos={photos} onChange={setPhotos} onUploadingChange={setUploading} />

      <PublishNote />
    </>
  );

  const rejectionSheet = (
    <SheetRoot open={blocked !== null} onOpenChange={(open) => !open && close()}>
      <BottomSheet title="Ulasan tidak bisa dikirim" className="lg:rounded-xl lg:p-6">
        <div className="flex flex-col gap-3.5 px-4 pt-1 pb-6 lg:gap-[18px] lg:p-0">
          <div className="flex items-start gap-3 lg:gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-error-soft lg:size-12">
              <CircleAlertIcon className="size-6 text-error lg:size-[26px]" strokeWidth={2} />
            </span>
            <div className="flex flex-col gap-1 lg:gap-1.5">
              <p className="text-[17px] font-bold text-ink-900 lg:text-xl lg:leading-[1.35]">
                Ulasan tidak bisa dikirim
              </p>
              <p className="text-sm leading-normal text-ink-900 lg:text-[15px]">{blocked}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-500" strokeWidth={2} />
            <p className="text-xs leading-normal text-ink-500">
              Ulasan juga hanya bisa ditulis untuk pesanan milikmu yang sudah berstatus Selesai.
            </p>
          </div>
          <MButton block className="h-[52px] lg:h-12 lg:w-auto lg:self-end lg:text-sm" onClick={close}>
            Mengerti
          </MButton>
        </div>
      </BottomSheet>
    </SheetRoot>
  );

  if (isDesktop) {
    if (blocked) return rejectionSheet;
    const dirty = rating > 0 || comment.trim() !== "" || photos.length > 0 || uploading;
    return (
      <SheetRoot open onOpenChange={(open) => !open && !create.isPending && close()}>
        <BottomSheet
          title="Tulis ulasan"
          className="lg:max-h-[calc(100svh-32px)] lg:max-w-[560px] lg:rounded-xl lg:p-0"
          onInteractOutside={(e) => dirty && e.preventDefault()}
        >
          <div className="flex shrink-0 items-center gap-2 px-6 pt-6 pb-[18px]">
            <p className="flex-1 text-xl leading-[1.35] font-bold text-ink-900">Tulis ulasan</p>
            <SheetClose
              aria-label="Tutup"
              className="flex size-11 items-center justify-center rounded-full text-ink-500 hover:bg-ink-50"
            >
              <XIcon className="size-[22px]" strokeWidth={2} />
            </SheetClose>
          </div>
          <div className="flex min-h-0 flex-col gap-[18px] overflow-y-auto px-6">{fields}</div>
          <div className="flex shrink-0 justify-end gap-2.5 px-6 pt-[18px] pb-6">
            <MButton variant="outline" className="text-sm" disabled={create.isPending} onClick={close}>
              Batal
            </MButton>
            <MButton className="text-sm" loading={create.isPending || uploading} onClick={submit}>
              Kirim ulasan
            </MButton>
          </div>
        </BottomSheet>
      </SheetRoot>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-white lg:hidden">
      <Header code={code} />
      <div className="flex flex-col gap-[18px] px-4 pt-3 pb-[100px]">{fields}</div>

      <StickyBar>
        <MButton block className="h-[52px]" loading={create.isPending || uploading} onClick={submit}>
          Kirim ulasan
        </MButton>
      </StickyBar>

      {rejectionSheet}
    </div>
  );
}
