"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ReceiptTextIcon, SearchIcon, StarIcon, StoreIcon, WifiOffIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MButton, MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { useSwipe } from "@/components/mobile/use-swipe";
import { EmptyState, OrderStatusBadge } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { AccountLayout, accountCardClass } from "@/features/account";
import { useIsCustomer } from "@/features/cart";
import { ProductThumb } from "@/features/cart";
import { formatDate, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPCClient } from "@/trpc/client";
import { canCancel, canUploadProof, ORDER_TABS, type OrderTab } from "../constants";
import { useOrders } from "../hooks/use-orders";
import type { OrderListItem } from "../types";
import { CancelOrderSheet } from "./order-cancel-sheet";

function matchesTab(order: OrderListItem, tab: OrderTab) {
  const def = ORDER_TABS.find((t) => t.value === tab);
  if (!def?.statuses) return true;
  return (def.statuses as readonly string[]).includes(order.status);
}

function reviewHref(order: OrderListItem) {
  const pending = order.items.filter((i) => !i.review);
  return pending.length === 1
    ? `/pesanan/${order.code}/ulasan/${pending[0].id}`
    : `/pesanan/${order.code}`;
}

const cardClass = cn("flex flex-col gap-2.5 border-t border-ink-200 bg-white p-3 lg:gap-3", accountCardClass);

function OrderCard({
  order,
  onCancel,
}: {
  order: OrderListItem;
  onCancel: (code: string) => void;
}) {
  const router = useRouter();
  const client = useTRPCClient();
  const queryClient = useQueryClient();
  const [buying, setBuying] = useState(false);
  const first = order.items[0];
  const more = order.items.length - 1;

  async function buyAgain() {
    setBuying(true);
    try {
      for (const item of order.items) {
        await client.cart.add.mutate({ productId: item.productId, quantity: item.quantity });
      }
      await queryClient.invalidateQueries();
      router.push("/keranjang");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan ke keranjang");
    } finally {
      setBuying(false);
    }
  }

  const small = "h-[38px] px-3.5 text-[13px] lg:h-[42px] lg:px-5 lg:text-sm";
  return (
    <li
      className={cn(cardClass, "lg:relative lg:hover:border-brand-200")}
    >
      <div className="flex items-center gap-2 lg:gap-2.5">
        <StoreIcon className="size-[18px] text-brand-600 lg:size-5" strokeWidth={1.8} />
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <p className="text-sm font-bold text-ink-900">Cadas Jaya Teknik</p>
          <p className="text-xs text-ink-500">
            {order.code} · {formatDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge
          status={order.status}
          className={order.status === "menunggu_konfirmasi" ? "lg:bg-brand-100 lg:text-brand-700" : undefined}
        />
      </div>
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3.5">
        {/* Di desktop tautan ini melebar menutupi kartu, jadi status tanpa tombol pun tetap bisa dibuka. */}
        <Link
          href={`/pesanan/${order.code}`}
          className="flex items-center gap-2.5 lg:min-w-0 lg:flex-1 lg:gap-3.5 lg:after:absolute lg:after:inset-0 lg:after:rounded-[12px]"
        >
          <ProductThumb src={first?.image ?? null} alt="" className="size-14 lg:size-[72px] lg:rounded-[10px]" />
          <div className="flex min-w-0 flex-1 flex-col gap-[3px] lg:gap-1">
            <p className="line-clamp-2 text-[13px] font-medium text-ink-900 lg:text-sm lg:leading-[1.35]">
              {first?.productName}
              {more > 0 ? ` dan ${more} produk lain` : ""}
            </p>
            <p className="text-sm font-bold text-brand-700 lg:text-[15px] lg:leading-[1.35]">
              Total: {formatRupiah(order.total)}
            </p>
          </div>
        </Link>
        <div className="flex justify-end gap-2 lg:relative lg:z-10 lg:shrink-0">
          {canCancel(order) ? (
            <MButton
              variant="outline"
              className={cn(small, order.status === "menunggu_konfirmasi" && "lg:hidden")}
              onClick={() => onCancel(order.code)}
            >
              Batalkan
            </MButton>
          ) : null}
          {canUploadProof(order) ? (
            <MLink href={`/pesanan/${order.code}/bayar`} className={cn(small, "px-[18px]")}>
              Bayar
            </MLink>
          ) : null}
          {order.needsReview ? (
            <MLink href={reviewHref(order)} variant="outline" className={cn(small, "gap-1.5")}>
              <StarIcon className="size-4 lg:size-[18px]" strokeWidth={2} />
              Beri ulasan
            </MLink>
          ) : null}
          {order.status === "selesai" || order.status === "dibatalkan" ? (
            <MButton variant="secondary" className={small} loading={buying} onClick={buyAgain}>
              Beli lagi
            </MButton>
          ) : (
            <MLink
              href={`/pesanan/${order.code}`}
              variant="secondary"
              className={cn(small, order.status !== "menunggu_konfirmasi" && "lg:hidden")}
            >
              Lihat detail
            </MLink>
          )}
        </div>
      </div>
    </li>
  );
}

const emptyClass = cn("lg:px-6 lg:py-14", accountCardClass);

function OrdersSkeleton() {
  return (
    <div role="status" className="flex flex-col lg:gap-3.5">
      <span className="sr-only">Memuat riwayat pesanan</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={cardClass}>
          <div className="flex items-center gap-2 lg:gap-2.5">
            <StoreIcon className="size-[18px] text-brand-600 lg:size-5" strokeWidth={1.8} />
            <div className="flex min-w-0 flex-1 flex-col gap-px">
              <p className="text-sm font-bold text-ink-900">Cadas Jaya Teknik</p>
              <SkeletonText className="text-xs" bar="w-40" />
            </div>
            <Skeleton className="h-[19px] w-28" />
          </div>
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3.5">
            <div className="flex items-center gap-2.5 lg:min-w-0 lg:flex-1 lg:gap-3.5">
              <Skeleton className="size-14 shrink-0 rounded-lg lg:size-[72px] lg:rounded-[10px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-[3px] lg:gap-1">
                <SkeletonText className="text-[13px] lg:text-sm lg:leading-[1.35]" bar="w-4/5 lg:w-3/5" />
                <SkeletonText className="text-sm lg:text-[15px] lg:leading-[1.35]" bar="w-32" />
              </div>
            </div>
            <div className="flex justify-end lg:shrink-0">
              <Skeleton className="h-[38px] w-24 rounded-[10px] lg:h-[42px] lg:w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const tabListClass =
  "cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white lg:mb-3.5 lg:gap-3 lg:rounded-t-[12px] lg:px-5 xl:gap-7";
const tabClass = (active: boolean) =>
  cn(
    "h-[46px] shrink-0 border-b-[3px] px-3.5 text-sm whitespace-nowrap lg:h-[50px] lg:px-1",
    active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
  );

/** Tampil sebelum tab dari URL terbaca, jadi belum ada tab yang ditandai aktif. */
export function OrderHistorySkeleton() {
  return (
    <AccountLayout title="Pesanan saya" active="pesanan">
      <TopBar
        title="Pesanan saya"
        backHref="/saya"
        cart={false}
        right={
          <span className="flex size-11 items-center justify-center text-brand-700" aria-hidden>
            <SearchIcon className="size-6" strokeWidth={1.8} />
          </span>
        }
        className="lg:hidden"
      />
      <div className={tabListClass} aria-hidden>
        {ORDER_TABS.map((t) => (
          <span key={t.value} className={cn("flex items-center", tabClass(false))}>
            {t.label}
          </span>
        ))}
      </div>
      <div className="flex flex-1 flex-col">
        <OrdersSkeleton />
      </div>
    </AccountLayout>
  );
}

export function OrderHistory() {
  const { session, isPending: sessionPending, isCustomer } = useIsCustomer();
  const orders = useOrders();
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const tab: OrderTab = ORDER_TABS.some((t) => t.value === tabParam) ? (tabParam as OrderTab) : "semua";
  const setTab = (next: OrderTab) => {
    router.replace(next === "semua" ? "/pesanan" : `/pesanan?tab=${next}`, { scroll: false });
  };
  const [search, setSearch] = useState<string | null>(null);
  const [cancelCode, setCancelCode] = useState<string | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const index = ORDER_TABS.findIndex((t) => t.value === tab);
  const go = (delta: number) => {
    const next = ORDER_TABS[index + delta];
    if (next) setTab(next.value);
  };
  const swipe = useSwipe<HTMLDivElement>({ onLeft: () => go(1), onRight: () => go(-1) });

  useEffect(() => {
    tabRefs.current[tab]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [tab]);

  const all = orders.data ?? [];
  const term = search?.trim().toLowerCase() ?? "";
  const filtered = all
    .filter((o) => matchesTab(o, tab))
    .filter(
      (o) =>
        !term ||
        o.code.toLowerCase().includes(term) ||
        o.items.some((i) => i.productName.toLowerCase().includes(term)),
    );

  const searchButton = (
    <button
      type="button"
      aria-label="Cari"
      onClick={() => setSearch((s) => (s === null ? "" : null))}
      className="flex size-11 items-center justify-center rounded-full text-brand-700"
    >
      {search === null ? (
        <SearchIcon className="size-6" strokeWidth={1.8} />
      ) : (
        <XIcon className="size-6" strokeWidth={1.8} />
      )}
    </button>
  );

  let body: React.ReactNode;
  if (sessionPending || (isCustomer && orders.isPending)) {
    body = <OrdersSkeleton />;
  } else if (!session) {
    body = (
      <EmptyState
        className={emptyClass}
        icon={ReceiptTextIcon}
        title="Masuk untuk melihat pesanan"
        description="Riwayat pesananmu tersimpan di akun."
        action={
          <MLink href="/masuk?next=/pesanan" className="h-[46px] px-6">
            Masuk
          </MLink>
        }
      />
    );
  } else if (!isCustomer) {
    body = (
      <EmptyState
        className={emptyClass}
        icon={ReceiptTextIcon}
        title="Pesanan khusus pelanggan"
        description="Untuk mengelola pesanan, buka panel admin."
        action={
          <MLink href="/admin/pesanan" className="h-[46px] px-6">
            Ke panel admin
          </MLink>
        }
      />
    );
  } else if (orders.isError) {
    body = (
      <EmptyState
        className={emptyClass}
        icon={WifiOffIcon}
        title="Koneksi terputus"
        description="Riwayat pesanan belum bisa dimuat. Periksa internet lalu coba lagi."
        action={
          <MButton className="px-7" onClick={() => orders.refetch()}>
            Coba lagi
          </MButton>
        }
      />
    );
  } else if (filtered.length === 0) {
    body = (
      <EmptyState
        className={emptyClass}
        icon={ReceiptTextIcon}
        title="Belum ada pesanan"
        description={
          all.length === 0
            ? "Pesanan yang menunggu konfirmasi pembayaran akan muncul di sini."
            : "Tidak ada pesanan pada kategori ini."
        }
        action={
          <MLink href="/produk" className="h-[46px] px-6">
            Belanja sekarang
          </MLink>
        }
      />
    );
  } else {
    body = (
      <ul className="flex flex-col lg:gap-3.5">
        {filtered.map((order) => (
          <OrderCard key={order.id} order={order} onCancel={setCancelCode} />
        ))}
      </ul>
    );
  }

  return (
    <AccountLayout title="Pesanan saya" active="pesanan">
      <TopBar title="Pesanan saya" backHref="/saya" cart={false} right={searchButton} className="lg:hidden" />
      {search !== null ? (
        <div className="border-b border-ink-200 bg-white px-3 py-2 lg:hidden">
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus
              type="search"
              aria-label="Cari pesanan"
              placeholder="Cari kode atau nama produk"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </div>
      ) : null}
      <div
        role="tablist"
        aria-label="Status pesanan"
        className={tabListClass}
      >
        {ORDER_TABS.map((t) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              ref={(el) => {
                tabRefs.current[t.value] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.value)}
              className={tabClass(active)}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <div ref={swipe} className="flex flex-1 flex-col">
        {body}
      </div>

      <CancelOrderSheet code={cancelCode} onClose={() => setCancelCode(null)} />
    </AccountLayout>
  );
}
