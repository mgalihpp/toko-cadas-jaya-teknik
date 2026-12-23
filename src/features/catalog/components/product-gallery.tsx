"use client";

import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, ShareIcon, ShoppingCartIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CountBadge } from "@/components/mobile/count-badge";
import { useCartCount } from "@/features/cart";
import { useFavoriteIds, useToggleFavorite } from "@/features/favorites";
import { cn } from "@/lib/utils";
import { shareProduct } from "./product-detail-share";
import { ProductImage } from "./product-image";

export const overlayButton =
  "relative flex size-10 items-center justify-center rounded-full bg-[rgba(15,36,56,.6)] text-white";

const arrowButton =
  "absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/[.92] text-brand-700 outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring lg:flex";

export function ProductGallery({
  productId,
  images,
  name,
  className,
}: {
  productId: string;
  images: { id: string; url: string }[];
  name: string;
  className?: string;
}) {
  const router = useRouter();
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState<string | null>(null);
  const cartCount = useCartCount();
  const favorites = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const favorited = favorites.has(productId);
  const slides = images.length > 0 ? images : [{ id: "empty", url: "" }];

  function show(next: number) {
    const el = scroller.current;
    if (!el) return;
    const target = (next + slides.length) % slides.length;
    el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className={className}>
      <div className="relative aspect-square w-full overflow-hidden bg-ink-100 lg:rounded-[14px]">
        <div
          ref={scroller}
          className="cjt-no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {slides.map((image) => (
            <div
              key={image.id}
              className="size-full shrink-0 snap-center overflow-hidden"
              onDoubleClick={() => setZoomed((z) => (z === image.id ? null : image.id))}
            >
              <ProductImage
                src={image.url || null}
                alt={name}
                loading="eager"
                className={cn(
                  "size-full object-cover transition-transform duration-200",
                  zoomed === image.id && "scale-[2]",
                )}
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-x-3 top-3 flex items-center lg:hidden">
          <button type="button" aria-label="Kembali" onClick={() => router.back()} className={overlayButton}>
            <ChevronLeftIcon className="size-6" strokeWidth={1.8} />
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Bagikan"
              onClick={() => shareProduct(name)}
              className={overlayButton}
            >
              <ShareIcon className="size-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              aria-label="Favorit"
              aria-pressed={favorited}
              onClick={() => toggleFavorite(productId)}
              className={overlayButton}
            >
              <HeartIcon className={cn("size-5", favorited && "fill-error text-error")} strokeWidth={1.8} />
            </button>
            <Link href="/keranjang" aria-label="Keranjang" className={overlayButton}>
              <ShoppingCartIcon className="size-5" strokeWidth={1.8} />
              <CountBadge count={cartCount} ringClass="border-toast" className="absolute -top-1 -right-1" />
            </Link>
          </div>
        </div>

        {slides.length > 1 ? (
          <>
            <span className="absolute right-3 bottom-3 rounded-xl bg-[rgba(15,36,56,.7)] px-2.5 py-1 text-xs text-white lg:right-3.5 lg:bottom-3.5 lg:rounded-[14px] lg:bg-[rgba(15,36,56,.75)] lg:px-3 lg:py-[5px]">
              {index + 1}
              <span className="lg:mx-1">/</span>
              {slides.length}
            </span>
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-[5px] lg:hidden">
              {slides.map((image, i) => (
                <span
                  key={image.id}
                  className={cn(
                    "h-[5px] rounded-[3px] transition-all",
                    i === index ? "w-[18px] bg-brand-600" : "w-[5px] bg-[rgba(15,36,56,.35)]",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Foto sebelumnya"
              onClick={() => show(index - 1)}
              className={cn(arrowButton, "left-3.5")}
            >
              <ChevronLeftIcon className="size-[22px]" strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Foto berikutnya"
              onClick={() => show(index + 1)}
              className={cn(arrowButton, "right-3.5")}
            >
              <ChevronRightIcon className="size-[22px]" strokeWidth={2} />
            </button>
          </>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="mt-3 hidden grid-cols-[repeat(5,minmax(0,96px))] gap-2.5 lg:grid">
          {slides.map((image, i) => (
            <button
              key={image.id}
              type="button"
              aria-label={`Lihat foto ${i + 1} dari ${slides.length}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => show(i)}
              className={cn(
                "aspect-square overflow-hidden rounded-[10px] border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index ? "border-brand-600" : "border-ink-200 hover:border-ink-300",
              )}
            >
              <ProductImage src={image.url || null} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
