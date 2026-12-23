"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import type { CatalogFilters } from "../schemas";

const STEP = 10_000;

export type PriceBounds = { lo: number; hi: number };
export type PriceFilter = Pick<CatalogFilters, "minPrice" | "maxPrice">;

export function usePriceBounds(): PriceBounds {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.catalog.priceRange.queryOptions());
  const lo = Math.floor(data.min / STEP) * STEP;
  return { lo, hi: Math.max(Math.ceil(data.max / STEP) * STEP, lo + STEP) };
}

export function PriceSlider({
  bounds: { lo, hi },
  minPrice,
  maxPrice,
  onChange,
  onRelease,
  className,
}: PriceFilter & {
  bounds: PriceBounds;
  onChange: (price: PriceFilter) => void;
  onRelease?: () => void;
  className?: string;
}) {
  const min = minPrice ?? lo;
  const max = maxPrice ?? hi;
  const pct = (value: number) => Math.min(100, Math.max(0, ((value - lo) / (hi - lo)) * 100));
  return (
    <div className={cn("relative h-7", className)}>
      <span className="absolute inset-x-0 top-3 h-1 rounded-sm bg-ink-200 lg:inset-x-2.5">
        <span
          className="absolute inset-y-0 rounded-sm bg-brand-600"
          style={{ left: `${pct(min)}%`, right: `${100 - pct(max)}%` }}
        />
      </span>
      <input
        type="range"
        aria-label="Harga minimum"
        className="cjt-range"
        // Saat kedua tombol geser menempel di ujung kanan, tombol minimum harus tetap bisa ditarik.
        style={{ zIndex: pct(min) > 50 ? 1 : undefined }}
        min={lo}
        max={hi}
        step={STEP}
        value={min}
        onChange={(e) => {
          const value = Number(e.target.value);
          onChange({ minPrice: value <= lo ? undefined : Math.min(value, max - STEP), maxPrice });
        }}
        onPointerUp={onRelease}
      />
      <input
        type="range"
        aria-label="Harga maksimum"
        className="cjt-range"
        min={lo}
        max={hi}
        step={STEP}
        value={max}
        onChange={(e) => {
          const value = Number(e.target.value);
          onChange({ minPrice, maxPrice: value >= hi ? undefined : Math.max(value, min + STEP) });
        }}
        onPointerUp={onRelease}
      />
    </div>
  );
}

export function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "relative h-[26px] w-11 shrink-0 rounded-full transition-colors",
        on ? "bg-brand-600" : "bg-ink-300",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-all",
          on ? "left-[21px]" : "left-[3px]",
        )}
      />
    </span>
  );
}
