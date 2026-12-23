"use client";

import { CheckIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CLEARED_FILTERS,
  REVERSED_PRICE_MESSAGE,
  isReversedPriceRange,
  type CatalogFilters,
} from "../schemas";
import type { CategoryWithCount } from "../types";
import {
  PriceSlider,
  SwitchTrack,
  usePriceBounds,
  type PriceBounds,
  type PriceFilter,
} from "./filter-controls";

const SLIDER_DELAY_MS = 500;
const PRICE_ERROR_ID = "filter-harga-error";

const CONDITION_OPTIONS = [
  { value: undefined, label: "Semua" },
  { value: "baru", label: "Baru" },
  { value: "bekas", label: "Bekas" },
] as const;

export const filterPanelClass =
  "hidden w-[306px] shrink-0 flex-col gap-4 rounded-[12px] border border-ink-200 bg-white p-5 lg:flex";

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40";

export function FilterDivider() {
  return <div className="h-px bg-ink-200" aria-hidden />;
}

function PriceField({
  label,
  value,
  onCommit,
  invalid,
}: {
  label: string;
  value: number;
  onCommit: (value: number | undefined) => void;
  invalid: boolean;
}) {
  const [text, setText] = useState<string | null>(null);

  function commit() {
    if (text === null) return;
    setText(null);
    onCommit(text ? Number(text) : undefined);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? PRICE_ERROR_ID : undefined}
      value={text === null ? formatRupiah(value) : text && formatRupiah(text)}
      onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 12))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") setText(null);
      }}
      className="h-[42px] w-full min-w-0 flex-1 rounded-[8px] border-[1.5px] border-ink-200 px-2.5 text-[13px] text-ink-900 outline-none focus:border-brand-600"
    />
  );
}

function PriceSection({
  bounds,
  minPrice,
  maxPrice,
  onChange,
}: PriceFilter & { bounds: PriceBounds; onChange: (price: PriceFilter) => void }) {
  const [draft, setDraft] = useState<PriceFilter>({ minPrice, maxPrice });
  const [synced, setSynced] = useState<PriceFilter>({ minPrice, maxPrice });
  if (synced.minPrice !== minPrice || synced.maxPrice !== maxPrice) {
    setSynced({ minPrice, maxPrice });
    setDraft({ minPrice, maxPrice });
  }
  const isReversed = (range: PriceFilter) =>
    isReversedPriceRange(range.minPrice ?? bounds.lo, range.maxPrice ?? bounds.hi);
  const reversed = isReversed(draft);

  // Rentang terbalik ditahan di draft dengan pesan, tidak diterapkan ke URL.
  function commit(next: PriceFilter) {
    if (isReversed(next)) {
      setDraft(next);
      return;
    }
    let { minPrice: from, maxPrice: to } = next;
    if (from !== undefined && from <= bounds.lo) from = undefined;
    if (to !== undefined && to >= bounds.hi) to = undefined;
    setDraft({ minPrice: from, maxPrice: to });
    if (from !== minPrice || to !== maxPrice) onChange({ minPrice: from, maxPrice: to });
  }

  // Geser lewat keyboard tidak punya momen "dilepas", jadi tunggu sebentar lalu terapkan.
  useEffect(() => {
    if (draft.minPrice === minPrice && draft.maxPrice === maxPrice) return;
    if (reversed) return;
    const timer = setTimeout(() => commit(draft), SLIDER_DELAY_MS);
    return () => clearTimeout(timer);
  });

  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="text-sm leading-[1.35] font-bold text-ink-900">Rentang harga</h3>
      <div className="flex items-center gap-1.5">
        <PriceField
          label="Harga minimum"
          value={draft.minPrice ?? bounds.lo}
          onCommit={(value) => commit({ ...draft, minPrice: value })}
          invalid={reversed}
        />
        <span className="text-sm text-ink-500" aria-hidden>
          –
        </span>
        <PriceField
          label="Harga maksimum"
          value={draft.maxPrice ?? bounds.hi}
          onCommit={(value) => commit({ ...draft, maxPrice: value })}
          invalid={reversed}
        />
      </div>
      {reversed ? (
        <p id={PRICE_ERROR_ID} role="alert" className="text-[13px] leading-[1.35] text-error">
          {REVERSED_PRICE_MESSAGE}
        </p>
      ) : null}
      <PriceSlider
        bounds={bounds}
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        onChange={setDraft}
        onRelease={() => commit(draft)}
        className="-mx-0.5 -mb-1"
      />
    </section>
  );
}

/** Panel filter di kiri katalog, hanya di desktop. Tiap pilihan langsung masuk ke URL. */
export function CatalogFilterPanel({
  filters,
  categories,
  onChange,
}: {
  filters: CatalogFilters;
  categories: CategoryWithCount[];
  onChange: (changes: Partial<CatalogFilters>) => void;
}) {
  const bounds = usePriceBounds();
  const selected = filters.categorySlugs ?? [];

  function toggleCategory(slug: string) {
    const next = selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug];
    onChange({ categorySlugs: next.length > 0 ? next : undefined });
  }

  return (
    <aside aria-label="Filter produk" className={filterPanelClass}>
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-lg leading-[1.35] font-bold text-ink-900">Filter</h2>
        <button
          type="button"
          onClick={() => onChange(CLEARED_FILTERS)}
          className={cn("rounded text-[13px] leading-[1.35] font-bold text-brand-600 hover:underline", focusRing)}
        >
          Reset
        </button>
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm leading-[1.35] font-bold text-ink-900">Kondisi</legend>
        {CONDITION_OPTIONS.map((option) => (
          <label key={option.label} className="flex cursor-pointer items-center gap-2.5">
            <input
              type="radio"
              name="kondisi"
              checked={filters.condition === option.value}
              onChange={() => onChange({ condition: option.value })}
              className={cn(
                "size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-[#B6C2CD] bg-clip-content p-[3px] checked:border-brand-600 checked:bg-brand-600",
                focusRing,
              )}
            />
            <span className="text-sm leading-[1.35] font-medium text-ink-900">{option.label}</span>
          </label>
        ))}
      </fieldset>

      {categories.length > 0 ? (
        <>
          <FilterDivider />
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-sm leading-[1.35] font-bold text-ink-900">Kategori</legend>
            {categories.map((category) => (
              <label key={category.id} className="flex cursor-pointer items-center gap-2.5">
                <span className="relative flex size-5 shrink-0">
                  <input
                    type="checkbox"
                    checked={selected.includes(category.slug)}
                    onChange={() => toggleCategory(category.slug)}
                    className={cn(
                      "peer size-5 cursor-pointer appearance-none rounded-[5px] border-2 border-[#B6C2CD] bg-white checked:border-brand-600 checked:bg-brand-600",
                      focusRing,
                    )}
                  />
                  <CheckIcon
                    className="pointer-events-none absolute inset-0 m-auto hidden size-[13px] text-white peer-checked:block"
                    strokeWidth={3}
                    aria-hidden
                  />
                </span>
                <span className="min-w-0 flex-1 text-sm leading-[1.35] font-medium text-ink-900">
                  {category.name}
                </span>
                <span className="text-xs leading-[1.35] text-ink-500">
                  {category.productCount}
                  <span className="sr-only"> produk</span>
                </span>
              </label>
            ))}
          </fieldset>
        </>
      ) : null}

      <FilterDivider />
      <PriceSection
        bounds={bounds}
        minPrice={filters.minPrice}
        maxPrice={filters.maxPrice}
        onChange={onChange}
      />

      <FilterDivider />
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(filters.inStock)}
        onClick={() => onChange({ inStock: filters.inStock ? undefined : true })}
        className={cn("flex items-center gap-2 rounded text-left", focusRing)}
      >
        <span className="flex-1 text-sm leading-[1.35] font-medium text-ink-900">Hanya yang tersedia</span>
        <SwitchTrack on={Boolean(filters.inStock)} />
      </button>
    </aside>
  );
}
