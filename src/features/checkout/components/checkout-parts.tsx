import { ClockIcon, TriangleAlertIcon } from "lucide-react";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductThumb, type CartItem } from "@/features/cart";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

export const checkoutColumnsClass =
  "flex flex-1 flex-col pb-[76px] lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-6 lg:pb-0 xl:grid-cols-[minmax(0,1fr)_422px]";
export const checkoutCardClass = "lg:gap-3.5 lg:rounded-[12px] lg:border lg:border-ink-200 lg:p-5";

export function Section({
  title,
  number,
  children,
  className,
}: {
  title: string;
  /** Nomor urut kartu, hanya tampil di desktop. */
  number?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <>
      <section className={cn("flex flex-col gap-2.5 bg-white p-3", checkoutCardClass, className)}>
        <h2 className="text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">
          {number ? <span className="hidden lg:inline">{number}. </span> : null}
          {title}
        </h2>
        {children}
      </section>
      <div className="h-1.5 shrink-0 lg:hidden" />
    </>
  );
}

/** Alamat dan jam buka toko: tiga baris di HP, satu baris di desktop. */
export function StoreLineSkeleton() {
  return (
    <>
      <SkeletonText lines={3} className="text-[13px] lg:hidden" />
      <SkeletonText className="hidden text-[13px] lg:flex" bar="w-96" />
    </>
  );
}

export function OrderLineSkeleton() {
  return (
    <li className="flex items-center gap-2.5 py-2 lg:gap-3 lg:py-2.5">
      <Skeleton className="size-14 shrink-0 rounded-lg lg:size-16" />
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <SkeletonText className="text-[13px] lg:text-sm lg:leading-[1.35]" bar="w-11/12" />
        <SkeletonText className="text-xs" bar="w-24" />
      </div>
      <SkeletonText className="text-sm" bar="w-20" />
    </li>
  );
}

export function OrderLine({ item }: { item: CartItem }) {
  const bad = !item.purchasable;
  const soldOut = !item.isActive || item.available <= 0;
  return (
    <li
      className={cn(
        "flex items-center gap-2.5 py-2 lg:gap-3 lg:py-2.5",
        bad && "-mx-3 bg-error-soft px-3 lg:-mx-5 lg:px-5",
      )}
    >
      <ProductThumb src={item.image} alt="" className={cn("size-14 lg:size-16", bad && "lg:opacity-45")} />
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p className="line-clamp-2 text-[13px] font-medium text-ink-900 lg:text-sm lg:leading-[1.35]">{item.name}</p>
        {bad ? (
          <p className="text-xs font-bold text-error">
            {soldOut
              ? "Habis. Baru saja dipesan pelanggan lain."
              : `Tersisa ${item.available}, kamu memesan ${item.quantity}.`}
          </p>
        ) : (
          <p className="text-xs text-ink-500">
            {formatRupiah(item.price)} · x{item.quantity}
          </p>
        )}
      </div>
      {bad ? (
        <span className="inline-flex items-center gap-1 rounded-md bg-error-soft px-2 py-[3px] text-[11px] font-bold whitespace-nowrap text-error">
          <TriangleAlertIcon className="size-3" />
          {soldOut ? "Habis" : "Stok kurang"}
        </span>
      ) : (
        <p className="text-sm font-bold text-ink-900">{formatRupiah(item.price * item.quantity)}</p>
      )}
    </li>
  );
}

/** Tanpa `subtotal` dan `shipping` berarti keranjangnya masih dimuat. */
export function Totals({ subtotal, shipping }: { subtotal?: number; shipping?: string }) {
  return (
    <>
      <div className="flex items-center gap-2 lg:leading-[1.35]">
        <p className="flex-1 text-sm text-ink-500">Subtotal produk</p>
        <p className="text-sm font-medium text-ink-900">
          {subtotal === undefined ? <SkeletonText bar="w-24" /> : formatRupiah(subtotal)}
        </p>
      </div>
      <div className="flex items-center gap-2 lg:leading-[1.35]">
        <p className="flex-1 text-sm text-ink-500">Ongkir</p>
        <p className="text-sm font-medium text-ink-900">{shipping ?? <SkeletonText bar="w-16" />}</p>
      </div>
      <div className="h-px bg-ink-200 lg:hidden" />
      <div className="flex items-center gap-2">
        <p className="flex-1 text-[15px] font-bold text-ink-900">Total pembayaran</p>
        <p className="text-lg font-bold text-brand-700 lg:text-2xl lg:leading-[1.35]">
          {subtotal === undefined ? <SkeletonText bar="w-32" /> : formatRupiah(subtotal)}
        </p>
      </div>
    </>
  );
}

export function HoldNote({ transferHours, className }: { transferHours: number | null; className?: string }) {
  return (
    <div className={cn("flex gap-2.5 rounded-[10px] border border-info-border bg-info-soft p-3", className)}>
      <ClockIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
      <p className="text-[13px] text-ink-900">
        Barang akan kami sisihkan setelah kamu membuat pesanan.
        {transferHours !== null
          ? ` Transfer dalam ${transferHours} jam, kalau tidak pesanan dibatalkan otomatis.`
          : ""}
      </p>
    </div>
  );
}
