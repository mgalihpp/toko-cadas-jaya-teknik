"use client";

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Photo = { id: string; url: string };

export function ReviewPhotoStrip({
  photos,
  thumbClassName = "size-16",
  className,
  muted,
}: {
  photos: Photo[];
  thumbClassName?: string;
  className?: string;
  muted?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);
  if (photos.length === 0) return null;
  const current = active === null ? null : photos[active];

  return (
    <>
      <div role="group" aria-label={`Foto dari pembeli, ${photos.length} foto`} className={cn("flex flex-wrap gap-1.5", className)}>
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`Perbesar foto ulasan ${i + 1} dari ${photos.length}`}
            onClick={() => setActive(i)}
            className={cn("shrink-0 overflow-hidden rounded-lg border border-ink-200 bg-ink-100", thumbClassName)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt="" loading="lazy" className={cn("size-full object-cover", muted && "opacity-60")} />
          </button>
        ))}
      </div>
      <Dialog.Root open={current !== null} onOpenChange={(open) => !open && setActive(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/85" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-4 outline-none"
          >
            <Dialog.Title className="sr-only">
              Foto ulasan {active === null ? "" : `${active + 1} dari ${photos.length}`}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Tutup"
              className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-white/15 text-white"
            >
              <XIcon className="size-6" strokeWidth={1.8} />
            </Dialog.Close>
            {current ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.url} alt={`Foto ulasan ${(active ?? 0) + 1}`} className="max-h-[80svh] max-w-full rounded-lg object-contain" />
            ) : null}
            {photos.length > 1 && active !== null ? (
              <div className="mt-4 flex items-center gap-4 text-white">
                <button
                  type="button"
                  aria-label="Foto sebelumnya"
                  disabled={active === 0}
                  onClick={() => setActive(active - 1)}
                  className="flex size-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-40"
                >
                  <ChevronLeftIcon className="size-6" />
                </button>
                <p className="text-sm font-medium">
                  {active + 1} / {photos.length}
                </p>
                <button
                  type="button"
                  aria-label="Foto berikutnya"
                  disabled={active === photos.length - 1}
                  onClick={() => setActive(active + 1)}
                  className="flex size-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-40"
                >
                  <ChevronRightIcon className="size-6" />
                </button>
              </div>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
