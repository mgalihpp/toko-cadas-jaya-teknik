"use client";

import type { inferRouterOutputs } from "@trpc/server";
import { EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { AdminCell, AdminRow, AdminTable } from "@/components/desktop/admin-ui";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductThumb } from "@/features/cart";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/api/root";
import { useSetProductActive } from "../hooks/use-product-mutations";
import { ToggleTrack } from "./toggle-track";

export type ProductRow = inferRouterOutputs<AppRouter>["admin"]["products"]["list"]["items"][number];

const COLUMNS = "28px minmax(0,3fr) 90px minmax(92px,1.2fr) minmax(56px,1fr) 70px 150px";
const HEAD = [
  <span key="select" className="sr-only">
    Pilih
  </span>,
  "Produk",
  "Kondisi",
  "Harga",
  "Stok",
  "Tampil",
  "Aksi",
];

const iconButton = "flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-ink-100";

export function ProductTable({
  items,
  selected,
  onToggle,
  onDelete,
}: {
  items: ProductRow[];
  selected: string[];
  onToggle: (id: string) => void;
  onDelete: (product: ProductRow) => void;
}) {
  return (
    <AdminTable label="Daftar produk" columns={COLUMNS} head={HEAD}>
      {items.map((product) => (
        <ProductTableRow
          key={product.id}
          product={product}
          selected={selected.includes(product.id)}
          onToggle={() => onToggle(product.id)}
          onDelete={() => onDelete(product)}
        />
      ))}
    </AdminTable>
  );
}

function ProductTableRow({
  product: p,
  selected,
  onToggle,
  onDelete,
}: {
  product: ProductRow;
  selected: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const setActive = useSetProductActive();
  const visible = setActive.isPending ? setActive.variables.isActive : p.isActive;
  const toggleVisible = () => {
    if (!setActive.isPending) setActive.mutate({ id: p.id, isActive: !p.isActive });
  };
  const EyeStateIcon = visible ? EyeIcon : EyeOffIcon;

  return (
    <AdminRow>
      <AdminCell>
        <Checkbox
          checked={selected}
          onCheckedChange={onToggle}
          aria-label={`Pilih ${p.name}`}
          className="size-5 rounded-[5px] border-2 border-[#B6C2CD] bg-white data-checked:border-brand-600 data-checked:bg-brand-600"
        />
      </AdminCell>
      <AdminCell className="flex items-center gap-3">
        <ProductThumb src={p.thumbnailUrl} alt="" className="size-[52px] rounded-md" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link
            href={`/admin/produk/${p.id}`}
            className="line-clamp-2 font-medium hover:text-brand-600 xl:line-clamp-1"
          >
            {p.name}
          </Link>
          <p className="truncate text-xs leading-[1.35] text-ink-500">{p.categoryName}</p>
        </div>
      </AdminCell>
      <AdminCell>
        <span
          className={cn(
            "inline-flex rounded-sm px-2 py-[3px] text-[11px] leading-[1.2] font-bold",
            p.condition === "baru" ? "bg-brand-100 text-brand-700" : "bg-warning-soft text-warning",
          )}
        >
          {p.condition === "baru" ? "Baru" : "Bekas"}
        </span>
      </AdminCell>
      <AdminCell className="font-bold">{formatRupiah(p.price)}</AdminCell>
      <AdminCell className={cn(p.available <= 2 && "font-bold text-error")}>{p.available} unit</AdminCell>
      <AdminCell>
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          aria-label={`Tampilkan ${p.name} di katalog`}
          onClick={toggleVisible}
          className="block rounded-full"
        >
          <ToggleTrack on={visible} />
        </button>
      </AdminCell>
      <AdminCell className="flex items-center gap-0.5">
        <Link
          href={`/admin/produk/${p.id}`}
          aria-label={`Ubah ${p.name}`}
          title="Ubah"
          className={cn(iconButton, "text-brand-600")}
        >
          <PencilIcon className="size-5" strokeWidth={1.9} />
        </Link>
        <button
          type="button"
          aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${p.name}`}
          title={visible ? "Sembunyikan" : "Tampilkan"}
          onClick={toggleVisible}
          className={cn(iconButton, "text-ink-500")}
        >
          <EyeStateIcon className="size-[22px]" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          aria-label={`Hapus ${p.name}`}
          title="Hapus"
          onClick={onDelete}
          className={cn(iconButton, "text-error")}
        >
          <Trash2Icon className="size-5" strokeWidth={1.9} />
        </button>
      </AdminCell>
    </AdminRow>
  );
}

export function ProductTableSkeleton({ rows }: { rows: number }) {
  return (
    <AdminTable label="Memuat produk" columns={COLUMNS} head={HEAD}>
      {Array.from({ length: rows }, (_, i) => (
        <AdminRow key={i}>
          <AdminCell>
            <Skeleton className="size-5" />
          </AdminCell>
          <AdminCell className="flex items-center gap-3">
            <Skeleton className="size-[52px] shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <SkeletonText bar="w-4/5" />
              <SkeletonText className="text-xs leading-[1.35]" bar="w-1/3" />
            </div>
          </AdminCell>
          <AdminCell>
            <Skeleton className="h-[19px] w-11 rounded-sm" />
          </AdminCell>
          <AdminCell>
            <SkeletonText bar="w-20" />
          </AdminCell>
          <AdminCell>
            <SkeletonText bar="w-12" />
          </AdminCell>
          <AdminCell>
            <Skeleton className="h-[26px] w-11 rounded-full" />
          </AdminCell>
          <AdminCell className="flex items-center gap-0.5">
            {["ubah", "lihat", "hapus"].map((key) => (
              <span key={key} className={iconButton}>
                <Skeleton className="size-5" />
              </span>
            ))}
          </AdminCell>
        </AdminRow>
      ))}
    </AdminTable>
  );
}
