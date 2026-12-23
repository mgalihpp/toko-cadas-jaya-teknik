"use client";

import { useQuery } from "@tanstack/react-query";
import { ReceiptTextIcon, SearchIcon, UserIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AdminCell, AdminRow, AdminTable, adminContentClass, panelClass } from "@/components/desktop/admin-ui";
import { DesktopPagination } from "@/components/desktop/pagination";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { useSwipe } from "@/components/mobile/use-swipe";
import { EmptyState, ErrorState, ORDER_STATUS_LABEL, OrderStatusBadge, type OrderStatus } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { formatWhen } from "../format";
import { useOrderActions } from "../hooks/use-order-actions";
import { useClampPage, usePagedParams } from "../hooks/use-paged-params";
import { isOrderStatus, PAYMENT_METHOD_LABEL } from "../labels";
import type { AdminOrderListItem } from "../types";
import { ActiveSearch } from "./active-search";

const TABS: { value: OrderStatus | null; label: string }[] = [
  { value: null, label: "Semua" },
  { value: "menunggu_pembayaran", label: "Menunggu bayar" },
  { value: "menunggu_konfirmasi", label: ORDER_STATUS_LABEL.menunggu_konfirmasi },
  { value: "dibayar", label: "Dibayar" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

function ago(date: Date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} mnt lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Kemarin" : `${days} hari lalu`;
}

/** Desktop memakai tanggal untuk pesanan yang lebih lama dari kemarin. */
function agoOrDate(date: Date) {
  const text = ago(date);
  return text.endsWith("hari lalu") ? formatWhen(date) : text;
}

const COLUMNS =
  "minmax(104px,1.35fr) minmax(74px,1.4fr) clamp(54px,calc(11.25vw - 72px),90px) minmax(88px,1.1fr) minmax(133px,1.5fr) minmax(46px,1fr) clamp(84px,calc(10vw - 24px),120px)";
const HEAD = ["Pesanan", "Pelanggan", "Metode", "Total", "Status", "Waktu", <span key="aksi" className="sr-only">Aksi</span>];
const rowActionClass = "h-[38px] w-full px-2 text-[13px]";

const DESKTOP_PAGE_SIZE = 10;

const tabListClass =
  "cjt-no-scrollbar flex overflow-x-auto border-b border-ink-200 bg-white lg:shrink-0 lg:gap-[26px] lg:bg-transparent";
const tabClass = (active: boolean) =>
  cn(
    "flex h-[46px] shrink-0 items-center gap-1.5 border-b-[3px] px-3.5 text-sm whitespace-nowrap lg:h-auto lg:gap-1 lg:px-1 lg:py-3 lg:leading-[1.35]",
    active ? "border-brand-600 font-bold text-brand-700" : "border-transparent font-medium text-ink-500",
  );

function OrderRowAction({ order }: { order: AdminOrderListItem }) {
  const { advance } = useOrderActions();
  const href = `/admin/pesanan/${order.code}`;
  if (order.status === "dibayar") {
    return (
      <MButton
        variant="secondary"
        aria-label={`Proses pesanan ${order.code}`}
        loading={advance.isPending}
        onClick={() => advance.mutate({ code: order.code, to: "diproses" })}
        className={rowActionClass}
      >
        Proses
      </MButton>
    );
  }
  const checkProof = order.status === "menunggu_konfirmasi";
  const label = checkProof ? "Cek bukti" : "Detail";
  return (
    <MLink
      href={href}
      variant={checkProof ? "primary" : "secondary"}
      aria-label={`${label} pesanan ${order.code}`}
      className={rowActionClass}
    >
      {label}
    </MLink>
  );
}

function OrdersTable({ orders }: { orders: AdminOrderListItem[] }) {
  return (
    <AdminTable label="Daftar pesanan" columns={COLUMNS} head={HEAD}>
      {orders.map((o) => (
        <AdminRow key={o.id}>
          <AdminCell className="font-bold">
            <Link href={`/admin/pesanan/${o.code}`} className="hover:text-brand-600 hover:underline">
              {o.code}
            </Link>
          </AdminCell>
          <AdminCell className="break-words">{o.recipientName}</AdminCell>
          <AdminCell className="text-ink-500">{PAYMENT_METHOD_LABEL[o.paymentMethod]}</AdminCell>
          <AdminCell className="font-bold">{formatRupiah(o.total)}</AdminCell>
          <AdminCell>
            <OrderStatusBadge status={o.status} />
          </AdminCell>
          <AdminCell className="text-[13px] text-ink-500">{agoOrDate(o.createdAt)}</AdminCell>
          <AdminCell>
            <OrderRowAction order={o} />
          </AdminCell>
        </AdminRow>
      ))}
    </AdminTable>
  );
}

export function AdminOrderList() {
  const trpc = useTRPC();
  const { searchParams, setParams, page, pageSize } = usePagedParams(DESKTOP_PAGE_SIZE);
  const rawStatus = searchParams.get("status");
  const status = isOrderStatus(rawStatus) ? rawStatus : undefined;
  const q = searchParams.get("q") ?? "";
  const [searching, setSearching] = useState(Boolean(q));
  const [text, setText] = useState(q);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    tabRefs.current[status ?? "semua"]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [status]);

  const list = useQuery(trpc.admin.orders.list.queryOptions({ status, q: q || undefined, page, pageSize }));
  const awaitingList = useQuery(trpc.admin.orders.list.queryOptions({ status: "menunggu_konfirmasi", pageSize: 1 }));
  const awaiting = awaitingList.data?.total ?? 0;
  const pageCount = list.data?.pageCount;
  useClampPage(page, pageCount, (next) => setParams({ page: next }));

  const search = (next: string) => {
    setText(next);
    setParams({ q: next || null, page: null });
  };

  const idx = TABS.findIndex((t) => (t.value ?? undefined) === status);
  const go = (delta: number) => {
    const next = TABS[idx + delta];
    if (next) setParams({ status: next.value, page: null });
  };
  const swipe = useSwipe<HTMLDivElement>({ onLeft: () => go(1), onRight: () => go(-1) });

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Pesanan"
        search={{ placeholder: "Cari pesanan atau produk", defaultValue: q, onSearch: search }}
        right={
          <AdminHeaderAction
            label={searching ? "Tutup pencarian" : "Cari"}
            onClick={() => {
              if (searching) {
                search("");
              }
              setSearching((s) => !s);
            }}
          >
            {searching ? <XIcon className="size-6" strokeWidth={1.8} /> : <SearchIcon className="size-6" strokeWidth={1.8} />}
          </AdminHeaderAction>
        }
      />
      {searching ? (
        <form
          role="search"
          className="border-b border-ink-200 bg-white px-3 py-2 lg:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            search(text.trim());
          }}
        >
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus
              type="search"
              aria-label="Cari pesanan"
              placeholder="Cari kode atau nama pelanggan"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </form>
      ) : null}
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div
          role="tablist"
          aria-label="Status pesanan"
          className={tabListClass}
        >
          {TABS.map((t) => {
            const active = (t.value ?? undefined) === status;
            const n = t.value === "menunggu_konfirmasi" ? awaiting : 0;
            return (
              <button
                key={t.value ?? "semua"}
                ref={(el) => {
                  tabRefs.current[t.value ?? "semua"] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setParams({ status: t.value, page: null })}
                className={tabClass(active)}
              >
                {t.label}
                {t.value === "menunggu_konfirmasi" && awaitingList.isPending ? (
                  <Skeleton className="h-4 w-[19px] rounded-full" />
                ) : null}
                {n > 0 ? (
                  <>
                    <span className="rounded-full bg-accent-yellow px-1.5 text-[11px] font-bold text-ink-900 lg:hidden">{n}</span>
                    <span className="hidden lg:inline">({n})</span>
                  </>
                ) : null}
              </button>
            );
          })}
        </div>

        <ActiveSearch q={q} onClear={() => search("")} />

        <div ref={swipe} className="flex flex-1 flex-col lg:flex-none">
          {list.isPending ? (
            <OrdersSkeleton />
          ) : list.isError ? (
            <ErrorState description={list.error.message} onRetry={() => list.refetch()} className={cn(panelClass, "lg:py-14")} />
          ) : list.data.items.length === 0 ? (
            <EmptyState
              icon={ReceiptTextIcon}
              title={q || status ? "Tidak ada pesanan yang cocok" : "Belum ada pesanan"}
              description={q || status ? "Coba ubah kata kunci atau status." : "Pesanan pelanggan akan muncul di sini."}
              action={
                q ? (
                  <MLink href={`/admin/produk?q=${encodeURIComponent(q)}`} variant="outline" className="hidden lg:inline-flex">
                    Cari di produk
                  </MLink>
                ) : undefined
              }
              className={cn(panelClass, "lg:py-14")}
            />
          ) : (
            <>
              <OrdersTable orders={list.data.items} />
              <ul className="lg:hidden">
                {list.data.items.map((o) => (
                  <li key={o.id} className="border-b border-ink-200 bg-white">
                    <Link href={`/admin/pesanan/${o.code}`} className="flex flex-col gap-2 p-3">
                      <div className="flex items-center gap-2">
                        <p className="flex-1 text-sm font-bold text-ink-900">{o.code}</p>
                        <OrderStatusBadge status={o.status} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <UserIcon className="size-4 text-ink-500" strokeWidth={1.8} />
                        <p className="text-[13px] font-medium text-ink-900">{o.recipientName}</p>
                        <p className="text-xs text-ink-500">{ago(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="flex-1 text-xs text-ink-500">
                          {o.lineCount} produk · {PAYMENT_METHOD_LABEL[o.paymentMethod]}
                        </p>
                        <p className="text-base font-bold text-brand-700">{formatRupiah(o.total)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        {pageCount ? (
          <DesktopPagination page={page} pageCount={pageCount} onPageChange={(next) => setParams({ page: next === 1 ? null : next })} />
        ) : null}
      </div>
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Memuat pesanan</span>
      <AdminTable label="Memuat pesanan" columns={COLUMNS} head={HEAD}>
        {Array.from({ length: DESKTOP_PAGE_SIZE }, (_, i) => (
          <AdminRow key={i}>
            {["w-28", "w-24", "w-14", "w-20", "w-28", "w-16"].map((width, cell) => (
              <AdminCell key={cell}>
                <SkeletonText bar={cn("max-w-full", width)} />
              </AdminCell>
            ))}
            <AdminCell>
              <Skeleton className="h-[38px] rounded-[10px]" />
            </AdminCell>
          </AdminRow>
        ))}
      </AdminTable>
      <div className="lg:hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2 border-b border-ink-200 bg-white p-3">
            <div className="flex items-center gap-2">
              <SkeletonText className="flex-1 text-sm" bar="w-40" />
              <Skeleton className="h-[19px] w-32" />
            </div>
            <div className="flex items-center gap-1.5">
              <UserIcon className="size-4 text-ink-500" strokeWidth={1.8} />
              <SkeletonText className="text-[13px]" bar="w-28" />
              <SkeletonText className="text-xs" bar="w-16" />
            </div>
            <div className="flex items-center gap-2">
              <SkeletonText className="flex-1 text-xs" bar="w-28" />
              <SkeletonText className="text-base" bar="w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Seluruh halaman pesanan selama filternya belum terbaca. */
export function AdminOrderListSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title="Pesanan"
        right={
          <AdminHeaderAction label="Cari">
            <SearchIcon className="size-6" strokeWidth={1.8} />
          </AdminHeaderAction>
        }
      />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div className={tabListClass} aria-hidden>
          {TABS.map((t) => (
            <span key={t.label} className={tabClass(t.value === null)}>
              {t.label}
            </span>
          ))}
        </div>
        <OrdersSkeleton />
      </div>
    </div>
  );
}
