"use client";

import { StoreIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductBadge } from "@/features/catalog";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartRow } from "../hooks/use-cart-row";
import type { CartItem } from "../lib";
import type { useCartSelection } from "../selection";
import { CartNotice, Checkbox, ProductThumb, QuantityStepper } from "./cart-item-row";

const columns =
  "grid items-center gap-2.5 px-5 grid-cols-[20px_64px_minmax(0,1fr)_92px_100px_104px_36px] xl:gap-4 xl:grid-cols-[30px_88px_minmax(0,1fr)_120px_120px_130px_40px]";
const rowClass = "border-b border-ink-200 py-[18px] last:border-b-0";
const checkboxClass = "size-5 rounded-[5px]";

/** Tabel keranjang khusus desktop. Daftar HP ada di CartItemRow. */
export function CartTable({
  items,
  selection,
  fulfillmentLabel,
}: {
  items: CartItem[];
  selection: ReturnType<typeof useCartSelection>;
  fulfillmentLabel: string;
}) {
  return (
    <CartTableFrame
      selectAll={
        <>
          <Checkbox
            checked={selection.allSelected}
            onChange={() => selection.setAll(!selection.allSelected)}
            label="Pilih semua"
            className={checkboxClass}
          />
          <span className="whitespace-nowrap">Semua ({items.length})</span>
        </>
      }
    >
      {items.map((item) => (
        <CartTableRow
          key={item.id}
          item={item}
          selected={selection.isSelected(item.id)}
          onToggle={() => selection.toggle(item.id)}
          fulfillmentLabel={fulfillmentLabel}
        />
      ))}
    </CartTableFrame>
  );
}

function CartTableFrame({ selectAll, children }: { selectAll: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      role="table"
      aria-label="Isi keranjang"
      className="hidden min-w-0 rounded-[12px] border border-ink-200 bg-white leading-[1.35] lg:block"
    >
      <div
        role="row"
        className={cn(
          columns,
          "rounded-t-[11px] border-b border-ink-200 bg-ink-50 py-3.5 text-[13px] font-medium text-ink-500",
        )}
      >
        <div role="columnheader" className="col-span-2 flex items-center gap-2.5 text-sm text-ink-900">
          {selectAll}
        </div>
        <span role="columnheader">Produk</span>
        <span role="columnheader" className="text-right">
          Harga
        </span>
        <span role="columnheader" className="text-center">
          Jumlah
        </span>
        <span role="columnheader" className="text-right">
          Subtotal
        </span>
        <span role="columnheader">
          <span className="sr-only">Hapus</span>
        </span>
      </div>
      <div className="flex items-center gap-2 border-b border-ink-200 px-5 py-3.5">
        <StoreIcon className="size-5 text-brand-700" strokeWidth={1.8} />
        <p className="text-[15px] font-bold text-ink-900">Cadas Jaya Teknik</p>
      </div>
      {children}
    </div>
  );
}

function CartTableRow({
  item,
  selected,
  onToggle,
  fulfillmentLabel,
}: {
  item: CartItem;
  selected: boolean;
  onToggle: () => void;
  fulfillmentLabel: string;
}) {
  const row = useCartRow(item);
  const href = `/produk/${item.slug}`;
  return (
    <div
      role="row"
      className={cn(columns, rowClass, row.busy && "opacity-60")}
    >
      <div role="cell" className="flex">
        <Checkbox
          checked={selected && !row.unavailable}
          onChange={onToggle}
          label={`Pilih ${item.name}`}
          className={checkboxClass}
        />
      </div>
      <div role="cell">
        <Link href={href} tabIndex={-1} aria-hidden>
          <ProductThumb
            src={item.image}
            alt=""
            className={cn("size-16 rounded-[10px] xl:size-[88px]", row.unavailable && "grayscale")}
          />
        </Link>
      </div>
      <div role="cell" className="flex min-w-0 flex-col gap-1.5">
        <Link
          href={href}
          className={cn(
            "text-[15px] font-medium break-words hover:text-brand-600",
            row.unavailable ? "text-ink-500" : "text-ink-900",
          )}
        >
          {item.name}
        </Link>
        <div className="flex items-center gap-2">
          <ProductBadge kind={item.condition} />
          <span className="text-xs text-ink-500">{fulfillmentLabel}</span>
        </div>
        <CartNotice row={row} className="mt-1 px-2.5 py-1.5" />
      </div>
      <p role="cell" className="text-right text-[15px] font-medium text-ink-900">
        {formatRupiah(item.price)}
      </p>
      <div role="cell" className="flex justify-center">
        <QuantityStepper item={item} row={row} />
      </div>
      <p role="cell" className="text-right text-base font-bold text-brand-700">
        {formatRupiah(item.price * item.quantity)}
      </p>
      <div role="cell">
        <button
          type="button"
          onClick={row.remove}
          disabled={row.busy}
          aria-label={`Hapus ${item.name}`}
          className="flex size-9 items-center justify-center rounded-full text-error hover:bg-error-soft xl:size-10"
        >
          <Trash2Icon className="size-6" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

export function CartTableSkeleton({ rows }: { rows: number }) {
  return (
    <CartTableFrame
      selectAll={
        <>
          <Skeleton className={checkboxClass} />
          <span className="whitespace-nowrap">Semua</span>
        </>
      }
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} role="row" className={cn(columns, rowClass)}>
          <Skeleton className={checkboxClass} />
          <Skeleton className="size-16 rounded-[10px] xl:size-[88px]" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <SkeletonText className="text-[15px]" bar="w-4/5" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-[19px] w-11" />
              <SkeletonText className="text-xs" bar="w-20" />
            </div>
          </div>
          <SkeletonText className="items-end text-[15px]" bar="w-20" />
          <Skeleton className="mx-auto h-9 w-[99px] rounded-lg" />
          <SkeletonText className="items-end text-base" bar="w-24" />
          <Skeleton className="size-9 rounded-full xl:size-10" />
        </div>
      ))}
    </CartTableFrame>
  );
}
