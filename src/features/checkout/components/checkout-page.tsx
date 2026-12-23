"use client";

import { LogInIcon, ShieldAlertIcon, ShoppingCartIcon, WifiOffIcon } from "lucide-react";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { MButton, MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPanel, useCart, useIsCustomer } from "@/features/cart";
import { CheckoutForm } from "./checkout-form";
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

function CheckoutSkeleton() {
  return (
    <div
      role="status"
      className="flex flex-col gap-1.5 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-6 xl:grid-cols-[minmax(0,1fr)_422px]"
    >
      <span className="sr-only">Memuat halaman pesanan</span>
      <div className="flex flex-col gap-1.5 lg:gap-[18px]">
        {[96, 150, 130].map((h, i) => (
          <Skeleton key={i} className="w-full rounded-none lg:min-h-[150px] lg:rounded-[12px]" style={{ height: h }} />
        ))}
      </div>
      <Skeleton className="h-[100px] w-full rounded-none lg:h-[420px] lg:rounded-[12px]" />
    </div>
  );
}
