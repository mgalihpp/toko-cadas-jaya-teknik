"use client";

import { CameraIcon, CircleAlertIcon, Loader2Icon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useUploadThing } from "@/lib/uploadthing";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { REVIEW_PHOTO_MAX, REVIEW_PHOTO_MAX_MB, type ReviewPhotoInput } from "../schemas";

const MAX_BYTES = REVIEW_PHOTO_MAX_MB * 1024 * 1024;

function formatMegabytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

type Props = {
  photos: ReviewPhotoInput[];
  onChange: (photos: ReviewPhotoInput[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
};

function PhotoRules() {
  return (
    <p className="text-xs leading-normal text-ink-500">
      Maksimal {REVIEW_PHOTO_MAX} foto. Format JPG, PNG, atau WebP, masing-masing sampai {REVIEW_PHOTO_MAX_MB} MB.
    </p>
  );
}

export function ReviewPhotosSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold text-ink-900">
        Foto <span className="font-normal text-ink-500">(opsional)</span>
      </p>
      <Skeleton className="size-[76px] rounded-[10px]" />
      <PhotoRules />
    </div>
  );
}

export function ReviewPhotosField({ photos, onChange, onUploadingChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<{ message: string; failed: boolean } | null>(null);
  const remaining = REVIEW_PHOTO_MAX - photos.length;
  const { startUpload, isUploading } = useUploadThing("reviewPhoto", {
    onClientUploadComplete: (res) => {
      const added = res.map((r) => ({ url: r.serverData.url, fileKey: r.serverData.key }));
      onChange([...photos, ...added].slice(0, REVIEW_PHOTO_MAX));
    },
    onUploadError: (e) => setError({ message: e.message || "Foto gagal diunggah, coba lagi.", failed: true }),
  });

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  async function pick(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const list = Array.from(files);
    const tooBig = list.find((file) => file.size > MAX_BYTES);
    if (tooBig) {
      setError({
        message: `${tooBig.name} berukuran ${formatMegabytes(tooBig.size)}. Maksimal ${REVIEW_PHOTO_MAX_MB} MB per foto, pilih foto yang lebih kecil.`,
        failed: true,
      });
    } else if (list.length > remaining) {
      setError({
        message: `Maksimal ${REVIEW_PHOTO_MAX} foto per ulasan. Hanya ${remaining} foto pertama yang diunggah.`,
        failed: false,
      });
    }
    const accepted = list.filter((file) => file.size <= MAX_BYTES).slice(0, remaining);
    if (accepted.length > 0) await startUpload(accepted);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-2">
        <p className="text-sm font-bold text-ink-900">
          Foto <span className="font-normal text-ink-500">(opsional)</span>
        </p>
        <p className={cn("ml-auto text-xs font-medium", error ? "text-error" : "text-ink-500")}>
          {photos.length}/{REVIEW_PHOTO_MAX}
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {photos.map((photo, i) => (
          <div key={photo.fileKey} className="relative size-[76px] overflow-hidden lg:size-24 rounded-[10px] border border-ink-200 bg-ink-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={`Foto ulasan ${i + 1}`} className="size-full object-cover" />
            <button
              type="button"
              aria-label={`Hapus foto ${i + 1}`}
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
              className="absolute top-0 right-0 flex size-11 items-start justify-end"
            >
              <span className="m-[5px] flex size-6 items-center justify-center rounded-full bg-toast/80 text-white">
                <XIcon className="size-3.5" strokeWidth={2.4} />
              </span>
            </button>
          </div>
        ))}
        {error?.failed ? (
          <div className="relative hidden size-24 flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-error bg-error-soft text-[11px] font-bold text-error lg:flex">
            <CircleAlertIcon className="size-[22px]" strokeWidth={2} aria-hidden />
            Gagal
            <button
              type="button"
              aria-label="Hapus foto yang gagal"
              onClick={() => setError(null)}
              className="absolute top-0 right-0 flex size-11 items-start justify-end"
            >
              <span className="m-[5px] flex size-6 items-center justify-center rounded-full bg-error text-white">
                <XIcon className="size-3.5" strokeWidth={2.4} />
              </span>
            </button>
          </div>
        ) : null}
        {remaining > 0 ? (
          <button
            type="button"
            disabled={isUploading}
            aria-label="Tambah foto"
            onClick={() => input.current?.click()}
            className="flex size-[76px] flex-col lg:size-24 items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-ink-400 bg-ink-50 text-xs font-medium text-brand-700 disabled:opacity-70"
          >
            {isUploading ? (
              <Loader2Icon className="size-[22px] animate-spin" />
            ) : (
              <CameraIcon className="size-[22px]" strokeWidth={1.8} />
            )}
            {isUploading ? "Mengunggah" : "Tambah"}
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-[13px] leading-snug font-medium text-error">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          {error.message}
        </p>
      ) : null}
      <PhotoRules />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void pick(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
