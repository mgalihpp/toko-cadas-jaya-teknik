"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductImage, type Condition } from "@/features/catalog";
import { cn } from "@/lib/utils";
import { HERO_PHOTOS } from "../picks";

export type HeroPhoto = { id: string; name: string; image: string | null; condition: Condition };

type Action = { href: string; label: string };
/** `photos` bernilai `null` selama fotonya masih dimuat. */
export type HeroSlide = {
  id: string;
  badge: string;
  title: string;
  text: string;
  actions: [Action, Action];
} & ({ photos: HeroPhoto[] | null } | { steps: { title: string; text: string }[] });

const AUTOPLAY_MS = 7000;
const AUTOPLAY_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const tile = "relative h-[124px] overflow-hidden rounded-[14px]";

function SlideVisual({ slide }: { slide: HeroSlide }) {
  if ("steps" in slide) {
    return (
      <ol className="grid grid-cols-2 gap-3">
        {slide.steps.map((step, i) => (
          <li
            key={step.title}
            className={cn(tile, "flex flex-col justify-center gap-1 bg-gradient-to-br from-[#DCEBF8] to-brand-200 px-4 xl:px-5")}
          >
            <span
              aria-hidden
              className="flex size-7 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white"
            >
              {i + 1}
            </span>
            <span className="text-[15px] leading-[1.35] font-bold text-brand-700">{step.title}</span>
            <span className="text-xs leading-[1.35] text-ink-900">{step.text}</span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      {slide.photos
        ? null
        : Array.from({ length: HERO_PHOTOS }, (_, i) => <Skeleton key={i} className={cn(tile, "opacity-80")} />)}
      {slide.photos?.map((photo) => (
        <div
          key={photo.id}
          className={cn(
            tile,
            "bg-gradient-to-br",
            photo.condition === "bekas" ? "from-[#F4E9D3] to-[#E9D3A6]" : "from-[#DCEBF8] to-brand-200",
          )}
        >
          <ProductImage
            src={photo.image}
            alt={photo.name}
            className={cn(
              "absolute inset-0 size-full bg-transparent",
              photo.condition === "bekas" ? "text-warning" : "text-brand-600",
            )}
          />
        </div>
      ))}
    </div>
  );
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || touched) return;
    if (!window.matchMedia(AUTOPLAY_QUERY).matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [count, paused, touched]);

  // Begitu pengunjung memilih slide sendiri, putaran otomatis berhenti.
  const go = (next: number) => {
    setTouched(true);
    setIndex((next + count) % count);
  };

  const arrow =
    "absolute top-1/2 z-10 -mt-[22px] flex size-11 items-center justify-center rounded-full bg-white/90 text-brand-700 outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-brand-300";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan toko"
      className="relative mt-5 h-[300px] overflow-hidden rounded-[16px] bg-[linear-gradient(120deg,#0A4F86,#1677C8)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        else if (e.key === "ArrowRight") go(index + 1);
      }}
    >
      <div aria-live={touched ? "polite" : "off"}>
        {slides.map((slide, i) => {
          const active = i === index;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} dari ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={cn(
                "absolute inset-0 flex items-center transition-opacity duration-500 motion-reduce:transition-none",
                active ? "opacity-100" : "opacity-0",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col items-start gap-3.5 px-16">
                <span className="rounded-sm bg-accent-yellow px-2 py-[3px] text-[11px] leading-[1.2] font-bold whitespace-nowrap text-ink-900">
                  {slide.badge}
                </span>
                <Title className="max-w-[520px] text-[32px] leading-[1.15] font-bold text-white xl:text-[40px]">
                  {slide.title}
                </Title>
                <p className="max-w-[480px] text-base leading-[1.35] text-[#CFE4F6]">{slide.text}</p>
                <div className="mt-2 flex items-center gap-3">
                  <Link
                    href={slide.actions[0].href}
                    className="flex h-[50px] items-center rounded-[10px] bg-white px-[26px] text-[15px] font-bold whitespace-nowrap text-brand-700 outline-none hover:bg-brand-50 focus-visible:ring-3 focus-visible:ring-brand-300"
                  >
                    {slide.actions[0].label}
                  </Link>
                  <Link
                    href={slide.actions[1].href}
                    className="flex h-[50px] items-center rounded-[10px] border-[1.5px] border-white px-[22px] text-[15px] font-bold whitespace-nowrap text-white outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-brand-300"
                  >
                    {slide.actions[1].label}
                  </Link>
                </div>
              </div>
              <div className="w-[400px] shrink-0 py-6 pr-6 xl:w-[520px]">
                <SlideVisual slide={slide} />
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <>
          <button type="button" aria-label="Slide sebelumnya" onClick={() => go(index - 1)} className={cn(arrow, "left-3.5")}>
            <ChevronLeftIcon className="size-[22px]" strokeWidth={2} />
          </button>
          <button type="button" aria-label="Slide berikutnya" onClick={() => go(index + 1)} className={cn(arrow, "right-3.5")}>
            <ChevronRightIcon className="size-[22px]" strokeWidth={2} />
          </button>
          <div className="absolute bottom-[5px] left-1/2 z-10 flex -translate-x-1/2">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${i + 1}: ${slide.title}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className="group flex h-6 items-center px-[3px] outline-none"
              >
                <span
                  className={cn(
                    "h-1.5 rounded-[3px] transition-all group-focus-visible:ring-2 group-focus-visible:ring-brand-300 motion-reduce:transition-none",
                    i === index ? "w-6 bg-white" : "w-1.5 bg-white/55 group-hover:bg-white/80",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
