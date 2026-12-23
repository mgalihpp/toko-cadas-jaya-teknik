"use client";

import {
  ChevronRightIcon,
  ClockIcon,
  LogInIcon,
  ShieldAlertIcon,
  ShoppingCartIcon,
  StoreIcon,
  WifiOffIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { TopBar } from "@/components/mobile/top-bar";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { getPreferredFulfillment } from "@/features/checkout/preference";
import { formatRupiah } from "@/lib/format";
import { useCart, useIsCustomer } from "../hooks/use-cart";
import { useCartSelection } from "../selection";
import { CartItemRow, Checkbox } from "./cart-item-row";
import { CartTable, CartTableSkeleton } from "./cart-table";
import { StatusPanel } from "./status-panel";

export function CartPage() {
  const { session, isPending: sessionPending, isCustomer } = useIsCustomer();
  const cart = useCart();
  const [editing, setEditing] = useState(false);
  const items = cart.data?.items ?? [];
  const selection = useCartSelection(items.map((i) => i.id));

  const loading = sessionPending || (isCustomer && cart.isPending);
  const ready = !loading && session && isCustomer && cart.data && items.length > 0;

  const title = ready ? `Keranjang (${items.length})` : "Keranjang";
  const edit =
    ready ? (
      <button
        type="button"
        onClick={() => setEditing((e) => !e)}
        className="px-3 text-sm font-bold text-brand-600"
      >
        {editing ? "Selesai" : "Ubah"}
      </button>
    ) : loading ? (
      <SkeletonText className="px-3 text-sm" bar="w-9" />
    ) : null;

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title={title} backHref="/" cart={false} right={edit} className="lg:hidden" />
      <DesktopBreadcrumb items={[{ label: "Keranjang" }]} />
      <h1 className="mb-[18px] hidden text-[28px] leading-[1.35] font-bold text-ink-900 lg:block">{title}</h1>
      {loading ? (
        <CartSkeleton />
      ) : !session ? (
        <StatusPanel
          icon={LogInIcon}
          title="Masuk untuk melihat keranjang"
          description="Masuk atau daftar dulu untuk menyimpan barang dan membuat pesanan."
        >
          <MLink href="/masuk?next=/keranjang" className="h-[46px] px-6">
            Masuk
          </MLink>
          <MLink href="/daftar?next=/keranjang" variant="secondary" className="h-[46px] px-6">
            Daftar
          </MLink>
        </StatusPanel>
      ) : !isCustomer ? (
        <StatusPanel
          icon={ShieldAlertIcon}
          tone="error"
          title="Keranjang khusus pelanggan"
          description="Untuk berbelanja, masuk dengan akun pelanggan."
        >
          <MLink href="/admin" variant="secondary" className="h-[46px] px-6">
            Ke Panel Admin
          </MLink>
        </StatusPanel>
      ) : cart.isError || !cart.data ? (
        <StatusPanel
          icon={WifiOffIcon}
          tone="error"
          title="Koneksi terputus"
          description="Keranjang belum bisa dimuat. Periksa internet lalu coba lagi."
        >
          <MButton className="px-7" loading={cart.isFetching} onClick={() => cart.refetch()}>
            Coba lagi
          </MButton>
        </StatusPanel>
      ) : items.length === 0 ? (
        <StatusPanel
          icon={ShoppingCartIcon}
          title="Keranjangmu masih kosong"
          description="Mulai dari kategori favorit atau lihat barang bekas pilihan."
        >
          <MLink href="/produk" className="h-[46px] px-6">
            Lihat katalog
          </MLink>
        </StatusPanel>
      ) : (
        <CartBody editing={editing} selection={selection} items={items} />
      )}
    </div>
  );
}

const desktopColumns =
  "hidden items-start gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_400px]";
const phoneListClass = "flex flex-1 flex-col pb-[76px] lg:hidden";

function PhoneListHead({ checkbox }: { checkbox: React.ReactNode }) {
  return (
    <>
      <div className="bg-white px-3 py-2">
        <div className="flex items-center gap-2.5 rounded-[10px] border border-info-border bg-info-soft px-2.5 py-2">
          <ClockIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
          <p className="text-[13px] text-ink-900">Barang akan kami sisihkan setelah kamu membuat pesanan.</p>
        </div>
      </div>
      <div className="h-2" />
      <div className="flex items-center gap-2 border-b border-ink-200 bg-white p-3">
        {checkbox}
        <StoreIcon className="size-5 text-brand-600" strokeWidth={1.8} />
        <p className="flex-1 text-[15px] font-bold text-ink-900">Cadas Jaya Teknik</p>
        <ChevronRightIcon className="size-[18px] text-ink-500" />
      </div>
    </>
  );
}

function CartBody({
  items,
  selection,
  editing,
}: {
  items: NonNullable<ReturnType<typeof useCart>["data"]>["items"];
  selection: ReturnType<typeof useCartSelection>;
  editing: boolean;
}) {
  const router = useRouter();
  const chosen = items.filter((i) => selection.isSelected(i.id) && i.purchasable);
  const total = chosen.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const fulfillment = getPreferredFulfillment() === "kirim" ? "Dikirim" : "Ambil di toko";

  const checkout = () => router.push("/checkout");

  return (
    <>
      <div className={desktopColumns}>
        <CartTable items={items} selection={selection} fulfillmentLabel={fulfillment} />
        <CartSummary
          summary={{
            count: chosen.length,
            total,
            shipping: fulfillment === "Dikirim" ? "Dikonfirmasi toko" : "Rp0",
          }}
          onCheckout={checkout}
        />
      </div>

      <div className={phoneListClass}>
        <PhoneListHead
          checkbox={
            <Checkbox
              checked={selection.allSelected}
              onChange={() => selection.setAll(!selection.allSelected)}
              label="Pilih semua"
            />
          }
        />
        <ul className="bg-white">
          {items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              selected={selection.isSelected(item.id)}
              onToggle={() => selection.toggle(item.id)}
              fulfillmentLabel={fulfillment}
              editing={editing}
            />
          ))}
        </ul>
      </div>

      <StickyBar className="lg:hidden">
        <div className="flex items-center gap-2">
          <Checkbox
            checked={selection.allSelected}
            onChange={() => selection.setAll(!selection.allSelected)}
            label="Pilih semua"
          />
          <span className="text-sm font-medium text-ink-900">Semua</span>
        </div>
        <div className="flex flex-1 flex-col text-right">
          <span className="text-xs text-ink-500">Total</span>
          <span className="text-lg leading-[1.2] font-bold text-brand-700">{formatRupiah(total)}</span>
        </div>
        <MButton
          size="lg"
          className="w-[150px]"
          disabled={chosen.length === 0}
          onClick={checkout}
        >
          Buat pesanan ({chosen.length})
        </MButton>
      </StickyBar>
    </>
  );
}

/** Tanpa `summary` berarti isi keranjangnya masih dimuat. */
function CartSummary({
  summary,
  onCheckout,
}: {
  summary?: { count: number; total: number; shipping: string };
  onCheckout?: () => void;
}) {
  return (
    <aside
      aria-label="Ringkasan belanja"
      className="sticky top-[104px] flex flex-col gap-3.5 rounded-[12px] border border-ink-200 bg-white p-5 leading-[1.35]"
    >
      <h2 className="text-lg leading-[1.35] font-bold text-ink-900">Ringkasan belanja</h2>
      <div className="flex items-center gap-2 text-sm">
        <span className="flex-1 text-ink-500">Subtotal{summary ? ` (${summary.count} produk)` : null}</span>
        <span className="font-medium text-ink-900">
          {summary ? formatRupiah(summary.total) : <SkeletonText bar="w-24" />}
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="flex-1 text-ink-500">Ongkir</span>
        <span className="font-medium text-ink-900">{summary ? summary.shipping : <SkeletonText bar="w-16" />}</span>
      </div>
      <div className="h-px bg-ink-200" />
      <div className="flex items-center gap-2">
        <span className="flex-1 text-[15px] font-bold text-ink-900">Total</span>
        <span className="text-2xl leading-[1.35] font-bold text-brand-700">
          {summary ? formatRupiah(summary.total) : <SkeletonText bar="w-36" />}
        </span>
      </div>
      {summary ? (
        <MButton block className="h-[54px]" disabled={summary.count === 0} onClick={onCheckout}>
          Buat pesanan ({summary.count})
        </MButton>
      ) : (
        <Skeleton className="h-[54px] rounded-[10px]" />
      )}
      <div className="flex gap-2.5 rounded-[10px] border border-info-border bg-info-soft px-3 py-2.5">
        <ClockIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
        <p className="text-[13px] text-ink-900">Barang akan kami sisihkan setelah kamu membuat pesanan.</p>
      </div>
    </aside>
  );
}

const SKELETON_ROWS = 3;

function CartSkeleton() {
  return (
    <div role="status" className="flex flex-1 flex-col lg:block">
      <span className="sr-only">Memuat keranjang</span>
      <div className={desktopColumns}>
        <CartTableSkeleton rows={SKELETON_ROWS} />
        <CartSummary />
      </div>
      <div className={phoneListClass}>
        <PhoneListHead checkbox={<Skeleton className="size-[22px]" />} />
        <div className="bg-white">
          {Array.from({ length: SKELETON_ROWS }, (_, i) => (
            <div key={i} className="flex items-center gap-2.5 border-b border-ink-200 p-3 last:border-b-0">
              <Skeleton className="size-[22px]" />
              <Skeleton className="size-[76px] rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
                <SkeletonText className="text-sm leading-[1.35]" bar="w-11/12" />
                <div className="flex items-center gap-1.5">
                  <Skeleton className="h-[19px] w-11" />
                  <SkeletonText className="text-xs" bar="w-20" />
                </div>
                <div className="flex items-center gap-2">
                  <SkeletonText className="flex-1 text-[15px]" bar="w-24" />
                  <Skeleton className="h-9 w-[103px] rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <StickyBar className="lg:hidden">
        <Skeleton className="size-[22px]" />
        <span className="text-sm font-medium text-ink-900">Semua</span>
        <div className="flex flex-1 flex-col items-end">
          <span className="text-xs text-ink-500">Total</span>
          <SkeletonText className="text-lg leading-[1.2]" bar="w-24" />
        </div>
        <Skeleton className="h-[50px] w-[150px] rounded-[10px]" />
      </StickyBar>
    </div>
  );
}
