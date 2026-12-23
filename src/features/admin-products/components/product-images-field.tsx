"use client";

import { CameraIcon, ImageIcon, Loader2Icon, PlusIcon, XIcon } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
import { MAX_IMAGES, type ProductImage } from "../schemas";

type Props = {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
};

const fieldClass = "flex flex-col gap-2.5 lg:gap-3";
const phoneTilesClass = "flex flex-wrap gap-2.5 lg:hidden";
const phoneAddClass =
  "flex size-[92px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-500 bg-brand-50 text-xs font-bold text-brand-700";
const desktopPhotosClass = "hidden lg:flex lg:flex-col lg:gap-3";
const desktopAddClass =
  "flex size-16 items-center justify-center rounded-md border-2 border-dashed border-brand-500 bg-brand-50 text-brand-700";
const photoRules = <p className="text-xs text-ink-500">JPG, PNG, atau WebP · maksimal 2 MB per foto</p>;

export function ProductImagesSkeleton() {
  return (
    <div className={fieldClass}>
      <div className={phoneTilesClass}>
        <span className={phoneAddClass}>
          <CameraIcon className="size-6" strokeWidth={1.8} />
          Tambah
        </span>
        <Skeleton className="size-[92px] rounded-xl" />
      </div>
      <div className={desktopPhotosClass}>
        <Skeleton className="h-[220px] rounded-[12px]" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="size-16" />
          <span className={desktopAddClass}>
            <PlusIcon className="size-6" />
          </span>
        </div>
      </div>
      {photoRules}
    </div>
  );
}

export function ProductImagesField({ images, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const remaining = MAX_IMAGES - images.length;
  const { startUpload, isUploading } = useUploadThing("productImage", {
    onClientUploadComplete: (res) => {
      const added = res.map((r) => ({ url: r.serverData.url, fileKey: r.serverData.key }));
      onChange([...images, ...added].slice(0, MAX_IMAGES));
      toast.success(`${added.length} foto diunggah`);
    },
    onUploadError: (error) => {
      toast.error(error.message || "Gagal mengunggah foto");
    },
  });

  async function pick(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    if (list.length > remaining) {
      toast.error(`Maksimal ${MAX_IMAGES} foto. Hanya ${remaining} foto pertama yang diunggah.`);
    }
    await startUpload(list.slice(0, remaining));
  }

  const openPicker = () => input.current?.click();
  const removeAt = (index: number) => onChange(images.filter((_, i) => i !== index));
  const makeMain = (index: number) => onChange([images[index], ...images.filter((_, i) => i !== index)]);

  return (
    <div className={fieldClass}>
      <div className={phoneTilesClass}>
        {remaining > 0 ? (
          <button
            type="button"
            disabled={isUploading}
            onClick={openPicker}
            className={phoneAddClass}
          >
            {isUploading ? <Loader2Icon className="size-6 animate-spin" /> : <CameraIcon className="size-6" strokeWidth={1.8} />}
            {isUploading ? "Mengunggah" : "Tambah"}
          </button>
        ) : null}
        {images.map((img, i) => (
          <div key={img.url} className="relative size-[92px]">
            <div className="size-full overflow-hidden rounded-xl bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={`Foto produk ${i + 1}`} className="size-full object-cover" />
            </div>
            <button
              type="button"
              aria-label={`Hapus foto ${i + 1}`}
              onClick={() => removeAt(i)}
              className="absolute -top-1.5 -right-1.5 flex size-[22px] items-center justify-center rounded-full bg-toast text-white"
            >
              <XIcon className="size-3.5" />
            </button>
            {i === 0 ? (
              <span className="absolute bottom-1.5 left-1.5 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Utama
              </span>
            ) : (
              <button
                type="button"
                aria-label={`Jadikan foto ${i + 1} utama`}
                onClick={() => makeMain(i)}
                className="absolute bottom-1.5 left-1.5 flex items-center gap-0.5 rounded bg-toast/80 px-1.5 py-0.5 text-[10px] font-bold text-white"
              >
                <ImageIcon className="size-2.5" />
                Utama
              </button>
            )}
          </div>
        ))}
      </div>
      <div className={desktopPhotosClass}>
        {images.length > 0 ? (
          <>
            <div className="relative h-[220px] overflow-hidden rounded-[12px] bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images[0].url} alt="Foto utama produk" className="size-full object-cover" />
              <span className="absolute top-2.5 left-2.5 rounded bg-brand-600 px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-white">
                Utama
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {images.map((img, i) => (
                <div key={img.url} className="group relative size-16">
                  <button
                    type="button"
                    aria-label={i === 0 ? "Foto 1, foto utama" : `Jadikan foto ${i + 1} utama`}
                    aria-pressed={i === 0}
                    title={i === 0 ? "Foto utama" : "Jadikan foto utama"}
                    onClick={() => i > 0 && makeMain(i)}
                    className={cn("size-full overflow-hidden rounded-md bg-ink-100", i > 0 && "opacity-80 hover:opacity-100")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="size-full object-cover" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus foto ${i + 1}`}
                    title="Hapus foto"
                    onClick={() => removeAt(i)}
                    className="absolute -top-1.5 -right-1.5 flex size-[22px] items-center justify-center rounded-full bg-toast text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                  >
                    <XIcon className="size-3.5" />
                  </button>
                </div>
              ))}
              {remaining > 0 ? (
                <button
                  type="button"
                  aria-label={isUploading ? "Mengunggah foto" : "Tambah foto"}
                  disabled={isUploading}
                  onClick={openPicker}
                  className={desktopAddClass}
                >
                  {isUploading ? <Loader2Icon className="size-6 animate-spin" /> : <PlusIcon className="size-6" />}
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <button
            type="button"
            disabled={isUploading}
            onClick={openPicker}
            className="flex h-[220px] flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-brand-500 bg-brand-50 text-sm font-bold text-brand-700"
          >
            {isUploading ? <Loader2Icon className="size-8 animate-spin" /> : <CameraIcon className="size-8" strokeWidth={1.8} />}
            {isUploading ? "Mengunggah" : "Tambah foto"}
          </button>
        )}
      </div>
      {photoRules}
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
