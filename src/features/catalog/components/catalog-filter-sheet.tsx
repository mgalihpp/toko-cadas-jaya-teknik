"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import {
  CLEARED_FILTERS,
  REVERSED_PRICE_MESSAGE,
  isReversedPriceRange,
  toProductListInput,
  type CatalogFilters,
} from "../schemas";
import type { CategoryWithCount } from "../types";
import { PriceSlider, SwitchTrack, usePriceBounds } from "./filter-controls";

type Draft = Pick<CatalogFilters, "condition" | "categorySlugs" | "minPrice" | "maxPrice" | "inStock">;

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-[38px] items-center rounded-[19px] border-[1.5px] px-3.5 text-sm",
        active
          ? "border-brand-600 bg-brand-100 font-bold text-brand-700"
          : "border-ink-200 bg-white font-medium text-ink-900",
      )}
    >
      {children}
    </button>
  );
}

function PriceInput({ value, label }: { value: number; label: string }) {
  return (
    <div
      aria-label={label}
      className="flex h-11 flex-1 items-center rounded-[10px] border-[1.5px] border-ink-200 px-3 text-sm text-ink-900"
    >
      {formatRupiah(value)}
    </div>
  );
}

export function CatalogFilterSheet({
  open,
  onOpenChange,
  filters,
  categories,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: CatalogFilters;
  categories: CategoryWithCount[];
  onApply: (draft: Draft) => void;
}) {
  const trpc = useTRPC();
  const bounds = usePriceBounds();

  const initial = (): Draft => ({
    condition: filters.condition,
    categorySlugs: filters.categorySlugs,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStock: filters.inStock,
  });
  const [draft, setDraft] = useState<Draft>(initial);
  const [seen, setSeen] = useState(open);
  if (open !== seen) {
    setSeen(open);
    if (open) setDraft(initial());
  }

  const reversed = isReversedPriceRange(draft.minPrice, draft.maxPrice);
  const { data: preview } = useQuery(
    trpc.catalog.products.queryOptions(
      { ...toProductListInput({ ...filters, ...draft, page: 1 }), pageSize: 1 },
      { enabled: open && !reversed, placeholderData: (prev) => prev }
    )
  );
  const min = draft.minPrice ?? bounds.lo;
  const max = draft.maxPrice ?? bounds.hi;
  const priceActive = draft.minPrice !== undefined || draft.maxPrice !== undefined;

  return (
    <SheetRoot open={open} onOpenChange={onOpenChange}>
      <BottomSheet title="Filter produk" className="h-[600px] max-h-[88svh]">
        <div className="flex h-12 items-center gap-1 pr-2 pl-4">
          <p className="flex-1 text-[17px] font-bold text-ink-900">Filter produk</p>
          <SheetClose
            aria-label="Tutup"
            className="flex size-10 items-center justify-center rounded-full text-ink-500"
          >
            <XIcon className="size-6" strokeWidth={1.8} />
          </SheetClose>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-1">
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-ink-900">Kondisi</h3>
            <div className="flex flex-wrap gap-2">
              <Chip active={!draft.condition} onClick={() => setDraft((d) => ({ ...d, condition: undefined }))}>
                Semua
              </Chip>
              <Chip active={draft.condition === "baru"} onClick={() => setDraft((d) => ({ ...d, condition: "baru" }))}>
                Baru
              </Chip>
              <Chip active={draft.condition === "bekas"} onClick={() => setDraft((d) => ({ ...d, condition: "bekas" }))}>
                Bekas
              </Chip>
            </div>
          </section>

          {categories.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-bold text-ink-900">Kategori</h3>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Chip
                    key={category.id}
                    active={draft.categorySlugs?.includes(category.slug) ?? false}
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        categorySlugs: d.categorySlugs?.includes(category.slug) ? undefined : [category.slug],
                      }))
                    }
                  >
                    {category.name}
                  </Chip>
                ))}
              </div>
            </section>
          ) : null}

          <section className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h3 className="flex-1 text-sm font-bold text-ink-900">Rentang harga</h3>
              {priceActive ? (
                <p className="text-[13px] font-bold text-brand-700">
                  {formatRupiah(min)} – {formatRupiah(max)}
                </p>
              ) : null}
            </div>
            <PriceSlider
              bounds={bounds}
              minPrice={draft.minPrice}
              maxPrice={draft.maxPrice}
              onChange={(price) => setDraft((d) => ({ ...d, ...price }))}
              className="mx-2 mt-1"
            />
            <div className="flex items-center gap-2">
              <PriceInput value={min} label="Harga minimum" />
              <span className="text-sm text-ink-500">–</span>
              <PriceInput value={max} label="Harga maksimum" />
            </div>
            {reversed ? (
              <p role="alert" className="text-[13px] leading-[1.35] text-error">
                {REVERSED_PRICE_MESSAGE}
              </p>
            ) : null}
          </section>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(draft.inStock)}
            onClick={() => setDraft((d) => ({ ...d, inStock: d.inStock ? undefined : true }))}
            className="flex items-center gap-2 py-1 text-left"
          >
            <CheckIcon className="size-5 text-success" strokeWidth={2.2} />
            <span className="flex-1 text-sm font-medium text-ink-900">Hanya yang stoknya tersedia</span>
            <SwitchTrack on={Boolean(draft.inStock)} />
          </button>
        </div>
        <div className="flex gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px]">
          <MButton
            variant="outline"
            className="w-[110px]"
            onClick={() =>
              setDraft(CLEARED_FILTERS)
            }
          >
            Reset
          </MButton>
          <MButton
            block
            disabled={reversed}
            onClick={() => {
              onApply(draft);
              onOpenChange(false);
            }}
          >
            Tampilkan {preview?.total ?? ""} produk
          </MButton>
        </div>
      </BottomSheet>
    </SheetRoot>
  );
}
