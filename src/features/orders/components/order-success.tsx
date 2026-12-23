"use client";

import { CheckIcon, LandmarkIcon, ReceiptTextIcon, SearchXIcon, StoreIcon } from "lucide-react";
import { MLink } from "@/components/mobile/m-button";
import { OrderStatusBadge } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductThumb, StatusPanel } from "@/features/cart";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useOrder } from "../hooks/use-orders";

const CONFETTI = ["#FFC93C", "#fff", "#7FD6FF", "#9ACBF5", "#FF9AAE"];
const PHONE_PIECES = 26;
const DESKTOP_PIECES = 46;

function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: DESKTOP_PIECES }, (_, i) => {
        const size = 6 + ((i * 5) % 6);
        return (
          <span
            key={i}
            className={cn("absolute top-0 lg:top-(--y)", i >= PHONE_PIECES && "hidden lg:block")}
            style={{
              "--y": `${30 + ((i * 83) % 270)}px`,
              left: `${(i * 37) % 100}%`,
              width: size,
              height: size + (i % 3) * 3,
              background: CONFETTI[i % CONFETTI.length],
              borderRadius: i % 3 === 0 ? "50%" : 2,
              animation: `cjt-fall ${2.2 + (i % 5) * 0.4}s ease-in ${(i % 7) * 0.25}s infinite`,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

const heroClass =
  "cjt-full-bleed relative flex h-[300px] shrink-0 flex-col items-center justify-center gap-2.5 overflow-hidden bg-gradient-to-b from-brand-700 to-brand-500 px-4 pb-8 lg:h-[460px] lg:gap-3.5 lg:pb-[70px]";
const cardClass =
  "relative z-10 flex flex-col lg:mx-auto lg:-mt-[70px] lg:w-[682px] lg:gap-3.5 lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:p-5 lg:leading-[1.35] lg:shadow-[0_10px_30px_rgba(10,40,70,.14)]";
const summaryClass =
  "mx-3 -mt-[30px] flex flex-col gap-2 rounded-xl bg-white p-3 shadow-[0_6px_20px_rgba(10,40,70,.12)] lg:m-0 lg:gap-3.5 lg:rounded-none lg:p-0 lg:shadow-none";
const actionsClass = "flex flex-col gap-2.5 p-3 pt-4 lg:flex-row lg:gap-3 lg:p-0";

/** Susunannya mengikuti pesanan transfer, pilihan awal di checkout. */
export function OrderSuccessSkeleton() {
  return (
    <div role="status" className="flex flex-1 flex-col">
      <span className="sr-only">Memuat pesanan</span>
      <div className={heroClass}>
        <Skeleton className="size-[84px] rounded-full opacity-30 lg:size-[100px]" />
        <SkeletonText className="text-[22px] opacity-30 lg:text-[34px] lg:leading-[1.35]" bar="w-64 lg:w-[400px]" />
        <SkeletonText className="text-sm opacity-30 lg:text-base lg:leading-[1.35]" bar="w-48" />
        <SkeletonText
          className="text-[30px] leading-[1.2] opacity-30 lg:text-[40px] lg:leading-[1.35]"
          bar="w-44 lg:w-60"
        />
      </div>
      <div className={cardClass}>
        <div className={summaryClass}>
          <div className="flex items-center gap-2">
            <StoreIcon className="size-5 text-brand-600 lg:size-[22px]" strokeWidth={1.8} />
            <p className="flex-1 text-[15px] font-bold text-ink-900 lg:text-base lg:leading-[1.35]">Cadas Jaya Teknik</p>
            <Skeleton className="h-[19px] w-32" />
          </div>
          <SkeletonText className="text-[13px] lg:text-sm lg:leading-[1.35]" />
          <div className="flex items-center gap-3">
            <Skeleton className="hidden size-14 rounded-lg lg:block" />
            <SkeletonText className="flex-1 text-[13px] lg:text-sm lg:leading-[1.35]" bar="w-3/4 lg:w-1/2" />
          </div>
        </div>
        <div className={actionsClass}>
          <Skeleton className="h-[50px] rounded-[10px] lg:h-[52px] lg:flex-1" />
          <Skeleton className="h-[50px] rounded-[10px] lg:h-[52px] lg:flex-1" />
          <Skeleton className="h-[46px] rounded-[10px] lg:hidden" />
        </div>
      </div>
    </div>
  );
}

export function OrderSuccess({ code }: { code: string }) {
  const { data: order, isPending } = useOrder(code);

  if (isPending) return <OrderSuccessSkeleton />;
  if (!order) {
    return (
      <StatusPanel
        icon={SearchXIcon}
        tone="error"
        title="Pesanan tidak ditemukan"
        description="Periksa lagi kode pesananmu, atau buka dari daftar pesanan."
        className="lg:mt-6"
      >
        <MLink href="/pesanan" className="px-6">
          Lihat pesanan saya
        </MLink>
      </StatusPanel>
    );
  }

  const transfer = order.paymentMethod === "transfer";
  const awaitingPay = transfer && order.status === "menunggu_pembayaran";
  const first = order.items[0];
  const more = order.items.length - 1;

  return (
    <div className="flex flex-1 flex-col">
      <div className={heroClass}>
        <Confetti />
        <span className="relative flex size-[84px] animate-[cjt-pop_.6s_ease-out] items-center justify-center rounded-full border-4 border-white lg:size-[100px] lg:border-[5px]">
          <CheckIcon className="size-11 text-white lg:size-[58px]" strokeWidth={3} />
        </span>
        <h1 className="relative text-[22px] font-bold text-white lg:text-[34px] lg:leading-[1.35]">Pesanan berhasil dibuat!</h1>
        <p className="relative text-sm text-[#CFE4F6] lg:text-base lg:leading-[1.35]">Kode pesanan {order.code}</p>
        <p className="relative text-[30px] leading-[1.2] font-bold text-white lg:text-[40px] lg:leading-[1.35]">{formatRupiah(order.total)}</p>
      </div>

      <div className={cardClass}>
        <section className={summaryClass}>
          <div className="flex items-center gap-2">
            <StoreIcon className="size-5 text-brand-600 lg:size-[22px]" strokeWidth={1.8} />
            <p className="flex-1 text-[15px] font-bold text-ink-900 lg:text-base lg:leading-[1.35]">Cadas Jaya Teknik</p>
            <OrderStatusBadge status={order.status} />
          </div>
          {awaitingPay && order.expiresAt ? (
            <p className="text-[13px] text-ink-500 lg:text-sm lg:leading-[1.35]">
              Selesaikan transfer sebelum {formatDateTime(order.expiresAt)}. Jika terlambat, pesanan dibatalkan otomatis.
            </p>
          ) : null}
          {!transfer ? (
            <p className="hidden text-sm leading-[1.35] text-ink-500 lg:block">
              {order.fulfillment === "ambil" ? "Bayar tunai saat ambil di toko." : "Bayar tunai saat barang diterima."}
            </p>
          ) : null}
          {first ? (
            <div className="flex items-center gap-3">
              <ProductThumb src={first.image} alt="" className="hidden size-14 lg:flex" />
              <p className="flex-1 text-[13px] font-medium text-ink-900 lg:text-sm lg:leading-[1.35]">
                {first.productName}
                {more > 0 ? ` + ${more} produk lain` : ""}
              </p>
            </div>
          ) : null}
        </section>

        <div className={actionsClass}>
          {awaitingPay ? (
            <MLink href={`/pesanan/${order.code}/bayar`} size="lg" block className="lg:h-[52px]">
              <LandmarkIcon className="size-[18px]" />
              Bayar sekarang
            </MLink>
          ) : null}
          <MLink href={`/pesanan/${order.code}`} variant="outline" size="lg" block className="lg:h-[52px]">
            <ReceiptTextIcon className="size-[18px]" />
            Lihat pesanan saya
          </MLink>
          <MLink href="/produk" variant="secondary" block className="h-[46px] lg:hidden">
            Lanjut belanja
          </MLink>
        </div>
      </div>
    </div>
  );
}
