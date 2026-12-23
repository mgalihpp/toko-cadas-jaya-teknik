"use client";

import {
  BanknoteIcon,
  LandmarkIcon,
  LogInIcon,
  MapPinIcon,
  ShieldAlertIcon,
  ShoppingCartIcon,
  StoreIcon,
  TruckIcon,
  WifiOffIcon,
} from "lucide-react";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { TopBar } from "@/components/mobile/top-bar";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { StatusPanel, useCart, useIsCustomer } from "@/features/cart";
import { cn } from "@/lib/utils";
import { CheckoutForm } from "./checkout-form";
import {
  checkoutCardClass,
  checkoutColumnsClass,
  HoldNote,
  OrderLineSkeleton,
  Section,
  StoreLineSkeleton,
  Totals,
} from "./checkout-parts";
import { CheckoutStepper } from "./checkout-stepper";

export function CheckoutPage() {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Buat pesanan" backHref="/keranjang" cart={false} className="lg:hidden" />
      <h1 className="sr-only hidden lg:block">Buat pesanan</h1>
      <CheckoutStepper current="Checkout" links={{ Keranjang: "/keranjang" }} />
      <CheckoutContent />
    </div>
  );
}

function CheckoutContent() {
  const { session, isPending: sessionPending, isCustomer } = useIsCustomer();
  const cart = useCart();
  const [placedCode, setPlacedCode] = useState<string | null>(null);

  if (placedCode) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center text-ink-500" role="status">
        <Loader2Icon className="size-6 animate-spin text-brand-600" />
        <p className="text-sm">Pesanan {placedCode} dibuat. Membuka halaman pembayaran…</p>
      </div>
    );
  }
  if (sessionPending || (isCustomer && cart.isPending)) return <CheckoutSkeleton />;
  if (!session) {
    return (
      <StatusPanel
        icon={LogInIcon}
        title="Masuk untuk memesan"
        description="Masuk atau daftar dulu supaya kamu bisa melihat status pesananmu."
      >
        <MLink href="/masuk?next=/checkout" className="h-[46px] px-6">
          Masuk
        </MLink>
      </StatusPanel>
    );
  }
  if (!isCustomer) {
    return (
      <StatusPanel
        icon={ShieldAlertIcon}
        tone="error"
        title="Khusus akun pelanggan"
        description="Untuk memesan, masuk dengan akun pelanggan."
      />
    );
  }
  if (cart.isError || !cart.data) {
    return (
      <StatusPanel
        icon={WifiOffIcon}
        tone="error"
        title="Koneksi terputus"
        description="Keranjang belum bisa dimuat. Periksa koneksi internet, lalu coba lagi."
      >
        <MButton className="px-7" loading={cart.isFetching} onClick={() => cart.refetch()}>
          Coba lagi
        </MButton>
      </StatusPanel>
    );
  }
  if (cart.data.items.length === 0) {
    return (
      <StatusPanel
        icon={ShoppingCartIcon}
        title="Keranjangmu masih kosong"
        description="Pilih barang di katalog untuk mulai memesan."
      >
        <MLink href="/produk" className="h-[46px] px-6">
          Lihat katalog
        </MLink>
      </StatusPanel>
    );
  }
  return (
    <CheckoutForm
      cart={cart.data}
      onPlaced={setPlacedCode}
      defaults={{
        recipientName: session.user.name ?? "",
        phone: session.user.phone ?? "",
      }}
    />
  );
}

const SKELETON_LINES = 3;

/** Susunannya mengikuti `CheckoutForm` dengan pilihan awal: ambil di toko dan transfer. */
function CheckoutSkeleton() {
  const lines = Array.from({ length: SKELETON_LINES }, (_, i) => <OrderLineSkeleton key={i} />);
  return (
    <div role="status" className={checkoutColumnsClass}>
      <span className="sr-only">Memuat halaman pesanan</span>
      <div className="flex flex-col lg:min-w-0 lg:gap-[18px]">
        <Section number={1} title="Cara menerima barang">
          <div className="flex rounded-[10px] bg-ink-50 p-[3px] lg:w-[368px] lg:p-1" aria-hidden>
            {[
              { label: "Kirim", Icon: TruckIcon },
              { label: "Ambil di toko", Icon: StoreIcon },
            ].map(({ label, Icon }) => (
              <span
                key={label}
                className="flex h-[42px] flex-1 items-center justify-center gap-1.5 text-sm font-bold text-ink-500 lg:h-11 lg:gap-2"
              >
                <Icon className="size-[18px]" strokeWidth={2} />
                {label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2.5 lg:gap-3 lg:leading-[1.35]">
            <MapPinIcon className="size-5 shrink-0 text-brand-600 lg:size-[22px]" strokeWidth={1.8} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-sm font-bold text-ink-900">Cadas Jaya Teknik</p>
              <StoreLineSkeleton />
            </div>
          </div>
        </Section>

        <Section number={2} title="Data penerima">
          <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4">
            {["Nama penerima", "Nomor telepon"].map((label) => (
              <div key={label} className="flex flex-col gap-1.5">
                <p className="text-[13px] font-medium text-ink-900">{label}</p>
                <Skeleton className="h-12 rounded-[10px]" />
              </div>
            ))}
          </div>
        </Section>

        <div className="lg:hidden">
          <Section title="Ringkasan pesanan">
            <ul className="flex flex-col">{lines}</ul>
          </Section>
        </div>

        <Section number={3} title="Metode pembayaran">
          <div className="flex gap-2 lg:gap-3" aria-hidden>
            {[
              { label: "Transfer", Icon: LandmarkIcon },
              { label: "Tunai", Icon: BanknoteIcon },
            ].map(({ label, Icon }) => (
              <div
                key={label}
                className="flex flex-1 flex-col gap-1 rounded-[10px] border-2 border-ink-200 p-2.5 lg:grid lg:grid-cols-[26px_minmax(0,1fr)] lg:gap-x-3 lg:gap-y-0.5 lg:p-3.5 lg:leading-[1.35]"
              >
                <span className="flex items-center gap-1.5 text-sm font-bold text-ink-900 lg:contents lg:text-[15px]">
                  <Icon
                    className="size-[18px] text-ink-500 lg:row-span-2 lg:size-[26px] lg:self-center"
                    strokeWidth={2}
                  />
                  {label}
                </span>
                <SkeletonText className="text-[11px] lg:text-xs" bar="w-24 lg:w-36" />
              </div>
            ))}
          </div>
          <HoldNote transferHours={24} className="hidden lg:flex" />
        </Section>
      </div>

      <div className={cn("hidden flex-col bg-white lg:flex", checkoutCardClass)}>
        <h2 className="text-lg leading-[1.35] font-bold text-ink-900">Ringkasan pesanan</h2>
        <ul className="flex flex-col gap-3.5">{lines}</ul>
        <div className="h-px bg-ink-200" />
        <Totals />
        <Skeleton className="h-[54px] rounded-[10px]" />
        <p className="text-center text-xs text-ink-500">Dengan membuat pesanan, kamu setuju pada syarat toko.</p>
      </div>

      <section className="flex flex-col gap-2 bg-white p-3 lg:hidden">
        <Totals />
      </section>
      <div className="h-2 lg:hidden" />
      <div className="px-3 pb-3 lg:hidden">
        <HoldNote transferHours={24} />
      </div>

      <StickyBar className="lg:hidden">
        <div className="flex flex-1 flex-col">
          <span className="text-xs text-ink-500">Total pembayaran</span>
          <SkeletonText className="text-[17px] leading-[1.3]" bar="w-28" />
        </div>
        <Skeleton className="h-[50px] w-[170px] rounded-[10px]" />
      </StickyBar>
    </div>
  );
}
