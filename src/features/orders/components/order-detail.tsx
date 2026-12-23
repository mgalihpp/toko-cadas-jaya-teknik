"use client";

import {
  CheckIcon,
  CircleCheckIcon,
  ClockIcon,
  FileTextIcon,
  MessageCircleIcon,
  PhoneIcon,
  TriangleAlertIcon,
  UploadIcon,
  WifiOffIcon,
  XIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { MButton, MLink } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { BackButton } from "@/components/mobile/top-bar";
import { EmptyState, TimelineSkeleton } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { accountCardClass } from "@/features/account";
import { ProductThumb } from "@/features/cart";
import { OrderItemReview, ReviewForm } from "@/features/reviews";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { whatsAppLink } from "@/lib/whatsapp";
import { useTRPC } from "@/trpc/client";
import { canCancel, canUploadProof, GENERIC_CANCEL_NOTES } from "../constants";
import { useOrder } from "../hooks/use-orders";
import type { OrderDetail as Order, OrderStatus } from "../types";
import { CancelOrderSheet } from "./order-cancel-sheet";

type Step = {
  key: string;
  label: string;
  note?: string;
  /** Tambahan di belakang catatan, hanya di desktop. */
  desktopNote?: string;
  state: "done" | "current" | "upcoming" | "failed";
};

const FLOW: OrderStatus[] = ["menunggu_pembayaran", "menunggu_konfirmasi", "dibayar", "diproses", "selesai"];

function lastLogAt(order: Order, status: OrderStatus) {
  return order.statusLogs.filter((l) => l.toStatus === status).at(-1)?.createdAt;
}

function buildSteps(order: Order, rejected: Order["payments"][number] | undefined): Step[] {
  const transfer = order.paymentMethod === "transfer";
  const steps: Step[] = [
    { key: "dibuat", label: "Pesanan dibuat", note: formatDateTime(order.createdAt), state: "done" },
  ];

  if (order.status === "dibatalkan") {
    for (const s of ["menunggu_konfirmasi", "dibayar", "diproses"] as const) {
      if (s === "menunggu_konfirmasi" && !transfer) continue;
      const at = lastLogAt(order, s);
      if (at) {
        steps.push({
          key: s,
          label: s === "menunggu_konfirmasi" ? "Bukti diunggah" : s === "dibayar" ? "Dibayar" : "Diproses",
          note: formatDateTime(at),
          state: "done",
        });
      }
    }
    steps.push({
      key: "dibatalkan",
      label: "Dibatalkan",
      note: formatDateTime(lastLogAt(order, "dibatalkan") ?? order.createdAt),
      state: "failed",
    });
    return steps;
  }

  const idx = FLOW.indexOf(order.status);
  if (transfer) {
    if (rejected) {
      steps.push({
        key: "ditolak",
        label: "Bukti ditolak",
        note: formatDateTime(rejected.confirmedAt ?? rejected.createdAt),
        state: "failed",
      });
      steps.push({ key: "ulang", label: "Unggah ulang bukti", note: "Menunggu kamu", state: "current" });
    } else if (idx >= 1) {
      steps.push({
        key: "bukti",
        label: "Bukti diunggah",
        note: formatDateTime(lastLogAt(order, "menunggu_konfirmasi") ?? order.createdAt),
        state: "done",
      });
      steps.push({
        key: "konfirmasi",
        label: "Menunggu konfirmasi toko",
        note: idx === 1 ? "Sedang dicek" : undefined,
        state: idx === 1 ? "current" : "done",
      });
    } else {
      steps.push({ key: "bayar", label: "Menunggu pembayaran", note: "Unggah bukti transfer", state: "current" });
    }
  } else if (idx === 0) {
    steps.push({ key: "bayar", label: "Menunggu pembayaran", note: "Bayar tunai saat serah terima", state: "current" });
  }

  for (const [key, label, at] of [
    ["dibayar", "Dibayar", FLOW.indexOf("dibayar")],
    ["diproses", "Diproses", FLOW.indexOf("diproses")],
    ["selesai", "Selesai", FLOW.indexOf("selesai")],
  ] as const) {
    const done = idx >= at;
    const current = idx === at && key !== "selesai";
    const when = lastLogAt(order, key as OrderStatus);
    steps.push({
      key,
      label,
      note: done && when ? formatDateTime(when) : undefined,
      desktopNote: key === "dibayar" && !transfer ? "Tunai" : undefined,
      state: key === "selesai" && done ? "done" : current ? "current" : done ? "done" : "upcoming",
    });
  }
  return steps;
}

function Timeline({ steps, compact }: { steps: Step[]; compact: boolean }) {
  return (
    <ol className={cn("flex flex-col pt-1.5", !compact && "lg:pt-2")}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const dot =
          step.state === "done"
            ? "bg-success"
            : step.state === "failed"
              ? "bg-error"
              : step.state === "current"
                ? "bg-brand-600 shadow-[0_0_0_5px_var(--color-brand-100)]"
                : "bg-ink-300";
        return (
          <li key={step.key} className={cn("relative flex gap-3 pb-4 last:pb-0", !compact && "lg:pb-[18px] lg:last:pb-0")}>
            <span className={cn("z-10 flex size-6 shrink-0 items-center justify-center rounded-full", dot)}>
              {step.state === "done" ? <CheckIcon className="size-4 text-white lg:size-3.5" strokeWidth={3} /> : null}
              {step.state === "failed" ? <XIcon className="size-4 text-white lg:size-3.5" strokeWidth={3} /> : null}
              {step.state === "current" ? <span className="size-2 rounded-full bg-white" /> : null}
            </span>
            {last ? null : (
              <span
                aria-hidden
                className={cn(
                  "absolute top-[26px] -bottom-1 left-[11px] w-0.5",
                  step.state === "done" ? "bg-success" : "bg-[#DCE3EA]",
                )}
              />
            )}
            <div className="flex flex-col gap-0.5">
              <p className={cn("text-sm font-bold lg:leading-[1.35]", step.state === "upcoming" ? "text-ink-500" : "text-ink-900")}>
                {step.label}
              </p>
              {step.note ? (
                <p className="text-xs text-ink-500 lg:leading-[1.35]">
                  {step.note}
                  {step.desktopNote ? <span className="hidden lg:inline"> · {step.desktopNote}</span> : null}
                </p>
              ) : (
                <p className="h-4 lg:hidden" />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const bannerClass = "flex gap-2.5 rounded-[10px] border p-3";

function Banner({
  order,
  rejected,
  cancelNote,
}: {
  order: Order;
  rejected: Order["payments"][number] | undefined;
  cancelNote: string | undefined;
}) {
  const note = rejected?.ownerNote?.trim();
  const config = rejected
    ? {
        tone: "border-error-border bg-error-soft",
        title: "Bukti ditolak",
        titleTone: "text-error",
        icon: <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />,
        body: `Bukti transfer ditolak.${note ? ` Catatan toko: "${note}"` : ""} Unggah ulang bukti yang benar.`,
      }
    : order.status === "menunggu_konfirmasi"
      ? {
          tone: "border-info-border bg-info-soft",
          title: "Menunggu konfirmasi",
          titleTone: "text-brand-700",
          icon: <ClockIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />,
          body: "Buktimu sudah terkirim. Toko akan mengecek dan mengonfirmasi pembayaran.",
        }
      : order.status === "menunggu_pembayaran"
        ? {
            tone: "border-warning-border bg-warning-soft",
            title: "Menunggu pembayaran",
            titleTone: "text-warning",
            icon: <ClockIcon className="size-5 shrink-0 text-warning" strokeWidth={2} />,
            body:
              order.paymentMethod === "transfer" && order.expiresAt
                ? `Unggah bukti transfer sebelum ${formatDateTime(order.expiresAt)} atau pesanan otomatis dibatalkan.`
                : "Bayar tunai saat serah terima barang.",
          }
        : order.status === "dibatalkan"
          ? {
              tone: "border-error-border bg-error-soft",
              title: "Pesanan dibatalkan",
              titleTone: "text-error",
              icon: <XIcon className="size-5 shrink-0 text-error" strokeWidth={2} />,
              body: `Pesanan ini dibatalkan dan stok sudah dilepas.${cancelNote ? ` Keterangan: ${cancelNote}` : ""}`,
            }
          : {
              tone: "border-success-border bg-success-soft",
              title:
                order.status === "dibayar"
                  ? "Pembayaran dikonfirmasi"
                  : order.status === "diproses"
                    ? "Pesanan diproses"
                    : "Pesanan selesai",
              titleTone: "text-success",
              icon: (
                <>
                  <CheckIcon className="size-5 shrink-0 text-success lg:hidden" strokeWidth={2.4} />
                  <CircleCheckIcon className="hidden size-[22px] shrink-0 text-success lg:block" strokeWidth={2} />
                </>
              ),
              body:
                order.status === "selesai"
                  ? "Terima kasih sudah belanja. Beri ulasan untuk produk yang kamu beli, ulasanmu langsung tampil di halaman produk."
                  : "Toko sedang menyiapkan pesananmu.",
            };
  return (
    <div className={cn(bannerClass, config.tone)}>
      {config.icon}
      <div className="flex flex-col gap-0.5">
        <p className={cn("text-sm font-bold lg:leading-[1.35]", config.titleTone)}>{config.title}</p>
        <p className="text-[13px] text-ink-900 lg:leading-[1.35]">{config.body}</p>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <p className="flex-1 text-sm text-ink-500 lg:leading-[1.35]">{label}</p>
      <div className="text-sm font-medium text-ink-900 lg:leading-[1.35]">{children}</div>
    </div>
  );
}

/** Tanpa `code` berarti kode dari URL belum terbaca. */
function Header({ code, badge = true }: { code?: string; badge?: boolean }) {
  const label = code ?? <SkeletonText bar="w-24" className="opacity-40" />;
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-0.5 border-b border-ink-200 bg-white px-1 lg:hidden">
        <BackButton href="/pesanan" />
        <h1 className="flex-1 text-[17px] font-bold text-ink-900">Detail pesanan</h1>
        {badge ? (
          <span className="mr-3 rounded-md bg-toast px-2 py-[3px] text-[11px] font-bold text-white">{label}</span>
        ) : null}
      </header>
      <DesktopBreadcrumb
        items={[{ label: "Pesanan saya", href: "/pesanan" }, { label: code ?? <SkeletonText bar="w-28" /> }]}
      />
      <div className="mb-4 hidden items-center gap-2.5 lg:flex">
        <h1 className="flex-1 text-[26px] leading-[1.35] font-bold text-ink-900">Detail pesanan</h1>
        {badge ? (
          <span className="rounded-sm bg-toast px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-white">
            {label}
          </span>
        ) : null}
      </div>
    </>
  );
}

const sectionTitle = "text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]";
const gridClass = "lg:grid lg:items-start lg:gap-x-6 lg:gap-y-[18px]";
const wideAside = "lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_442px]";

const card = cn("bg-white p-3", accountCardClass);
const pageClass = "flex flex-1 flex-col pb-[76px] lg:pb-0";
const bodyClass = "flex flex-1 flex-col lg:flex-none lg:grid-rows-[auto_auto_1fr]";
const bannerSectionClass = "bg-white p-3 lg:bg-transparent lg:p-0";
const historySectionClass = "flex flex-col gap-1.5 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:gap-2";
const paymentSectionClass = "flex flex-col gap-2.5 lg:gap-3";

export function OrderDetailSkeleton({ code }: { code?: string }) {
  return (
    <div role="status" className={pageClass}>
      <span className="sr-only">Memuat detail pesanan</span>
      <Header code={code} />
      <div className={cn(bodyClass, gridClass, wideAside)}>
        <div className={bannerSectionClass}>
          <div className={cn(bannerClass, "border-ink-200 bg-white")}>
            <Skeleton className="size-5 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <SkeletonText className="text-sm lg:leading-[1.35]" bar="w-40" />
              <SkeletonText lines={2} className="text-[13px] lg:hidden" />
              <SkeletonText className="hidden text-[13px] leading-[1.35] lg:flex" bar="w-4/5" />
            </div>
          </div>
        </div>
        <div className="h-1.5 lg:hidden" />
        <div className={cn(historySectionClass, card)}>
          <h2 className={sectionTitle}>Riwayat status</h2>
          <TimelineSkeleton steps={5} className="lg:pt-2" stepClassName="lg:pb-[18px] lg:last:pb-0" />
          <StickyBar className="lg:mt-[18px]">
            <Skeleton className="h-[50px] flex-1 rounded-[10px] lg:h-12" />
          </StickyBar>
        </div>
        <div className="h-1.5 lg:hidden" />
        <div className={cn("flex flex-col gap-2.5 lg:gap-3.5", card)}>
          <h2 className={sectionTitle}>Produk</h2>
          <div className="flex items-center gap-2.5 lg:gap-3">
            <Skeleton className="size-14 shrink-0 rounded-lg lg:size-16 lg:rounded-md" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <SkeletonText className="text-[13px] lg:text-sm lg:leading-[1.35]" bar="w-11/12 lg:w-3/5" />
              <SkeletonText className="text-xs lg:leading-[1.35]" bar="w-24" />
            </div>
            <SkeletonText className="text-sm lg:text-[15px]" bar="w-20" />
          </div>
        </div>
        <div className="h-1.5 lg:hidden" />
        <div className={cn(paymentSectionClass, card)}>
          <h2 className={sectionTitle}>Pembayaran</h2>
          <Row label="Metode">
            <SkeletonText bar="w-24" />
          </Row>
          <Row label="Pengambilan">
            <SkeletonText bar="w-24" />
          </Row>
          <Row label="Total">
            <SkeletonText className="text-base lg:text-xl lg:leading-[1.35]" bar="w-28" />
          </Row>
          <Skeleton className="h-11 rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}

export function OrderDetail({ code }: { code: string }) {
  const { data: order, isPending, isError, error, refetch } = useOrder(code);
  const trpc = useTRPC();
  const { data: settings, isPending: settingsPending } = useQuery(trpc.settings.get.queryOptions());
  const isDesktop = useIsDesktop();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);
  const [reviewItemId, setReviewItemId] = useState<string | null>(null);

  if (isPending || settingsPending) return <OrderDetailSkeleton code={code} />;

  if (isError) {
    const notFound = error.data?.code === "NOT_FOUND";
    return (
      <div className="flex flex-1 flex-col">
        <Header code={code} badge={false} />
        <EmptyState
          className={cn("lg:px-6 lg:py-14", accountCardClass)}
          icon={notFound ? TriangleAlertIcon : WifiOffIcon}
          title={notFound ? "Pesanan tidak ditemukan" : "Koneksi terputus"}
          description={
            notFound
              ? "Pesanan ini tidak ada atau bukan milik akunmu."
              : "Detail pesanan belum bisa dimuat. Periksa internet lalu coba lagi."
          }
          action={
            notFound ? (
              <MLink href="/pesanan" className="h-[46px] px-6">
                Lihat pesanan saya
              </MLink>
            ) : (
              <MButton className="px-7" onClick={() => refetch()}>
                Coba lagi
              </MButton>
            )
          }
        />
      </div>
    );
  }

  const latest = order.payments[0];
  const rejected =
    order.status === "menunggu_pembayaran" && latest?.status === "ditolak" ? latest : undefined;
  const proof = order.payments.find((p) => p.proofUrl)?.proofUrl ?? null;
  const steps = buildSteps(order, rejected);
  const cancelNote = order.statusLogs
    .filter((l) => l.toStatus === "dibatalkan")
    .at(-1)
    ?.note?.trim();
  const shownCancelNote = cancelNote && !GENERIC_CANCEL_NOTES.includes(cancelNote) ? cancelNote : undefined;
  const phone = settings?.phone.trim();
  const whatsApp = whatsAppLink(
    phone,
    `Halo Cadas Jaya Teknik, saya ingin menanyakan pesanan ${order.code} (total ${formatRupiah(order.total)}).`,
  );
  const contact = whatsApp ?? (phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "/kontak");
  const external = contact.startsWith("https://") ? { target: "_blank", rel: "noreferrer" } : {};

  const done = order.status === "selesai";
  const canPay = canUploadProof(order);

  return (
    <div className={pageClass}>
      <Header code={order.code} />
      <div
        className={cn(
          bodyClass,
          gridClass,
          done ? "lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]" : wideAside,
        )}
      >
        <section aria-label="Status pesanan" className={bannerSectionClass}>
          <Banner order={order} rejected={rejected} cancelNote={shownCancelNote} />
        </section>
        <div className="h-1.5 lg:hidden" />
        <section className={cn(historySectionClass, card)}>
          <h2 className={sectionTitle}>Riwayat status</h2>
          <Timeline steps={steps} compact={done} />
          <StickyBar className={done ? "lg:hidden" : "lg:mt-[18px]"}>
            {whatsApp && canPay ? (
              <a
                href={whatsApp}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat toko lewat WhatsApp"
                className="flex size-[50px] shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 bg-white text-brand-700 lg:hidden"
              >
                <MessageCircleIcon className="size-[22px]" strokeWidth={1.8} />
              </a>
            ) : null}
            {canPay ? (
              <MLink
                href={`/pesanan/${order.code}/bayar`}
                size="lg"
                className={cn(
                  "w-auto min-w-0 px-2 text-sm lg:h-12 lg:px-4 lg:text-[15px]",
                  rejected ? "flex-[3] lg:flex-[3]" : "flex-auto lg:flex-1",
                )}
              >
                <UploadIcon className="size-[18px]" />
                {rejected ? "Unggah ulang bukti" : "Bayar sekarang"}
              </MLink>
            ) : (
              <a
                href={contact}
                {...external}
                className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-brand-600 bg-white text-[15px] font-bold text-brand-700 lg:h-12 lg:px-4"
              >
                {whatsApp ? <MessageCircleIcon className="size-[18px] lg:hidden" /> : null}
                <PhoneIcon className={cn("size-[18px]", whatsApp && "hidden lg:block")} strokeWidth={2} />
                {whatsApp ? <span className="lg:hidden">Chat toko via WhatsApp</span> : null}
                <span className={whatsApp ? "hidden lg:inline" : undefined}>Hubungi toko</span>
              </a>
            )}
            {canCancel(order) ? (
              <MButton
                variant="dangerOutline"
                size="lg"
                className={cn(
                  "min-w-0 px-2 text-sm lg:h-12 lg:px-4 lg:text-[15px]",
                  rejected ? "flex-[2] lg:flex-[2]" : "flex-auto lg:flex-1",
                )}
                onClick={() => setCancelOpen(true)}
              >
                <span>
                  Batalkan{rejected ? null : <span className="lg:hidden"> pesanan</span>}
                </span>
              </MButton>
            ) : null}
          </StickyBar>
        </section>
        <div className="h-1.5 lg:hidden" />
        <section className={cn("flex flex-col lg:gap-3.5", done ? "gap-3" : "gap-2.5", card)}>
          <h2 className={sectionTitle}>Produk</h2>
          {order.items.map((item, i) => (
            <div
              key={item.id}
              className={cn("flex flex-col gap-2.5", done && i > 0 && "border-t border-ink-200 pt-3 lg:pt-3.5")}
            >
              <div className="flex items-center gap-2.5 lg:gap-3">
                <ProductThumb src={item.image} alt="" className="size-14 lg:size-16 lg:rounded-md" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="line-clamp-2 text-[13px] font-medium text-ink-900 lg:text-sm lg:leading-[1.35]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-ink-500 lg:hidden">
                    {formatRupiah(item.unitPrice)} · x{item.quantity}
                  </p>
                  <p className="hidden text-xs leading-[1.35] text-ink-500 lg:block">
                    {item.condition ? `${item.condition === "baru" ? "Baru" : "Bekas"} · ` : ""}x{item.quantity}
                  </p>
                </div>
                <p className="text-sm font-bold text-ink-900 lg:text-[15px]">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </p>
              </div>
              {done ? (
                <OrderItemReview
                  code={order.code}
                  item={item}
                  onReview={isDesktop ? () => setReviewItemId(item.id) : undefined}
                />
              ) : null}
            </div>
          ))}
        </section>
        <div className="h-1.5 lg:hidden" />
        <section className={cn(paymentSectionClass, card)}>
          <h2 className={sectionTitle}>Pembayaran</h2>
          <Row label="Metode">{order.paymentMethod === "transfer" ? "Transfer bank" : "Tunai"}</Row>
          <Row label="Pengambilan">{order.fulfillment === "ambil" ? "Ambil di toko" : "Dikirim"}</Row>
          {order.fulfillment === "kirim" && order.address ? (
            <Row label="Alamat">
              <span className="block max-w-[200px] text-right lg:max-w-[420px]">{order.address}</span>
            </Row>
          ) : null}
          <Row label="Total">
            <span className="text-base font-bold text-brand-700 lg:text-xl lg:leading-[1.35]">
              {formatRupiah(order.total)}
            </span>
          </Row>
          {order.paymentMethod === "transfer" ? (
            <Row label="Bukti transfer">
              {proof ? (
                <button
                  type="button"
                  aria-label="Lihat bukti transfer"
                  onClick={() => setProofOpen(true)}
                  className="size-11 overflow-hidden rounded-lg bg-toast lg:block lg:size-14 lg:rounded-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={proof} alt="" className="size-full object-cover" />
                </button>
              ) : (
                <span className="text-ink-500">Belum ada</span>
              )}
            </Row>
          ) : null}
          <MLink href={`/pesanan/${order.code}/invoice`} variant="outline" size="sm" block>
            <FileTextIcon className="size-[18px]" />
            Lihat invoice
          </MLink>
        </section>
      </div>

      <CancelOrderSheet code={cancelOpen ? order.code : null} onClose={() => setCancelOpen(false)} />

      {isDesktop && reviewItemId ? (
        <ReviewForm code={order.code} itemId={reviewItemId} onClose={() => setReviewItemId(null)} />
      ) : null}

      <SheetRoot open={proofOpen} onOpenChange={setProofOpen}>
        <BottomSheet title="Bukti transfer" className="lg:max-w-[720px] lg:rounded-xl lg:p-6">
          <div className="flex h-12 shrink-0 items-center gap-1 pr-2 pl-4 lg:mb-3 lg:h-11 lg:p-0">
            <p className="flex-1 text-[17px] font-bold text-ink-900 lg:text-xl">Bukti transfer</p>
            <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500">
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="overflow-auto px-4 pb-5 lg:p-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {proof ? <img src={proof} alt="Bukti transfer" className="w-full rounded-xl" /> : null}
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
