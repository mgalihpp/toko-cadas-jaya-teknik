import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Bingkai lembar invoice di layar desktop. */
export const invoiceSheetClass =
  "lg:mx-auto lg:w-full lg:max-w-[794px] lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-ink-200";

const label = "text-xs font-bold text-ink-500";
const numeric = "hidden pl-3 text-right @xl:table-cell";

/** Lembar kosong dengan susunan yang sama dengan `InvoiceDocument`. */
export function InvoiceSkeleton() {
  return (
    <div role="status" className={invoiceSheetClass}>
      <span className="sr-only">Memuat invoice</span>
      <div className="@container w-full bg-white text-[13px] leading-[1.45] text-ink-900" aria-hidden>
        <div className="flex flex-col gap-5 p-4 @xl:gap-7 @xl:p-10">
          <div className="flex flex-col gap-4 border-b-2 border-brand-700 pb-5 @xl:flex-row @xl:items-start @xl:justify-between @xl:gap-8">
            <div className="flex min-w-0 gap-3 @xl:w-[340px]">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-brand-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.svg" alt="" className="size-10" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold">Cadas Jaya Teknik</p>
                <SkeletonText lines={2} className="text-xs" />
                <SkeletonText className="text-xs" bar="w-3/4" />
              </div>
            </div>
            <div className="flex items-end justify-between gap-3 @xl:flex-col @xl:text-right">
              <div className="min-w-0">
                <p className="text-2xl leading-tight font-bold text-brand-700 @xl:text-[28px]">Invoice</p>
                <SkeletonText bar="w-36" />
              </div>
              <Skeleton className="h-[26px] w-24 shrink-0" />
            </div>
          </div>

          <div className="grid gap-5 @xl:grid-cols-2 @xl:gap-8">
            <div>
              <p className={label}>Ditagihkan kepada</p>
              <SkeletonText className="mt-1 text-[15px]" bar="w-32" />
              <SkeletonText bar="w-28" />
            </div>
            <div>
              <p className={label}>Rincian pesanan</p>
              <div className="mt-1 flex flex-col gap-1">
                {["Tanggal", "Kode pesanan", "Pembayaran", "Pengambilan"].map((name) => (
                  <div key={name} className="flex gap-3">
                    <span className="w-[110px] shrink-0 text-ink-500">{name}</span>
                    <SkeletonText className="flex-1" bar="w-28" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <table className="w-full border-collapse">
            <thead>
              <tr className="border-y border-ink-300 text-xs text-ink-500">
                <th className="py-2 text-left font-bold">Produk</th>
                <th className={cn(numeric, "py-2 font-bold")}>Harga satuan</th>
                <th className={cn(numeric, "py-2 font-bold")}>Jumlah</th>
                <th className="py-2 pl-3 text-right font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-ink-200 align-top">
                <td className="py-3">
                  <SkeletonText bar="w-48" />
                  <SkeletonText className="text-xs @xl:hidden" bar="w-24" />
                </td>
                <td className={cn(numeric, "py-3")}>
                  <SkeletonText className="items-end" bar="w-20" />
                </td>
                <td className={cn(numeric, "py-3")}>
                  <SkeletonText className="items-end" bar="w-4" />
                </td>
                <td className="py-3 pl-3">
                  <SkeletonText className="items-end" bar="w-20" />
                </td>
              </tr>
            </tbody>
          </table>

          <div className="flex flex-col gap-5 @xl:flex-row-reverse @xl:items-start @xl:justify-between @xl:gap-8">
            <div className="flex flex-col gap-2 @xl:w-[290px] @xl:shrink-0">
              <div className="flex justify-between gap-3">
                <span className="text-ink-500">Subtotal</span>
                <SkeletonText bar="w-20" />
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-ink-300 pt-2">
                <span className="text-[15px] font-bold">Total</span>
                <SkeletonText className="text-xl" bar="w-28" />
              </div>
            </div>
            <div className="min-w-0 @xl:w-[340px]">
              <p className={label}>Pembayaran</p>
              <SkeletonText lines={2} className="mt-1" />
            </div>
          </div>

          <p className="border-t border-ink-200 pt-4 text-xs text-ink-500">
            Invoice ini dibuat otomatis oleh sistem Cadas Jaya Teknik.
          </p>
        </div>
      </div>
    </div>
  );
}
