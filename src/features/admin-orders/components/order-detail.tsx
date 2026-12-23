"use client";

import { useQuery } from "@tanstack/react-query";
import { BanknoteIcon, CheckIcon, EyeIcon, FileTextIcon, PackageIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { adminContentClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState, OrderStatusBadge, TimelineSkeleton } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { formatFullStamp, formatTime } from "../format";
import { useOrderActions } from "../hooks/use-order-actions";
import type { AdminOrderDetail as Order } from "../types";

const REASONS = ["Nominal tidak sesuai", "Foto buram", "Bukan bukti transfer"];

type Step = {
  key: string;
  label: string;
  note?: string;
  state: "done" | "current" | "upcoming" | "failed";
  /** Desktop hanya menampilkan satu langkah berikutnya setelah pesanan dibayar. */
  phoneOnly?: boolean;
};

const cardClass = cn(panelClass, "lg:rounded-[12px]");
const columnsClass = "flex flex-1 flex-col lg:flex-none lg:flex-row lg:items-start lg:gap-5 lg:p-7";
const proofColumnClass = "flex flex-col lg:min-w-0 lg:flex-[1.3]";
const infoColumnClass = "flex flex-col lg:min-w-0 lg:flex-1 lg:gap-4";
const stepClass = "pb-4 last:pb-0 lg:pb-[18px] lg:last:pb-[18px]";

function buildSteps(order: Order): Step[] {
  const who = (actor: string | null) =>
    actor === null ? "Sistem" : actor === order.userId ? "Pelanggan" : "Pengelola";
  const label: Record<string, string> = {
    menunggu_pembayaran: "Pesanan dibuat",
    menunggu_konfirmasi: "Bukti diunggah",
    dibayar: "Dibayar",
    diproses: "Diproses",
    selesai: "Selesai",
    dibatalkan: "Dibatalkan",
  };
  const steps: Step[] = order.statusLogs.map((l) => {
    const when = `${formatTime(l.createdAt).replace(":", ".")} · ${who(l.actorId)}`;
    const rejected = l.fromStatus === "menunggu_konfirmasi" && l.toStatus === "menunggu_pembayaran";
    if (rejected) {
      const reason = l.note?.replace(/^Bukti ditolak: /, "");
      return { key: l.id, label: "Bukti ditolak", note: reason ? `${when} · ${reason}` : when, state: "failed" };
    }
    const cancelNote = l.toStatus === "dibatalkan" ? l.note?.trim() : undefined;
    return {
      key: l.id,
      label: label[l.toStatus],
      note: cancelNote ? `${when} · ${cancelNote}` : when,
      state: l.toStatus === "dibatalkan" ? "failed" : "done",
    };
  });
  const terminal = order.status === "selesai" || order.status === "dibatalkan";
  if (steps.length > 0 && !terminal) {
    const last = steps[steps.length - 1];
    if (order.status === "menunggu_konfirmasi") {
      steps.push({ key: "cek", label: "Menunggu konfirmasi", note: "Sekarang", state: "current" });
    } else if (order.status === "menunggu_pembayaran") {
      if (last.state === "failed") steps.push({ key: "ulang", label: "Menunggu bukti baru", note: "Sekarang", state: "current" });
      else last.state = "current";
    }
  }
  const next =
    order.status === "dibayar"
      ? ["Diproses", "Selesai"]
      : order.status === "diproses"
        ? ["Selesai"]
        : order.status === "menunggu_konfirmasi"
          ? ["Dibayar", "Diproses"]
          : [];
  next.forEach((n, i) =>
    steps.push({
      key: `next-${n}`,
      label: n,
      state: "upcoming",
      phoneOnly: i > 0 || order.status === "menunggu_konfirmasi",
    }),
  );
  return steps;
}

/** Kartu Pelanggan dan Produk digabung jadi satu kartu di desktop, jadi bingkainya ada di induk. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <section className="flex flex-col gap-2.5 bg-white p-3 lg:p-0">
        <h2 className="text-[15px] font-bold text-ink-900 lg:hidden">{title}</h2>
        {children}
      </section>
      <div className="h-1.5 shrink-0 lg:hidden" />
    </>
  );
}

function Warning({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "gap-2.5 rounded-[10px] border border-warning-border bg-warning-soft px-2.5 py-2 lg:p-3",
        className,
      )}
    >
      <TriangleAlertIcon className="size-5 shrink-0 text-warning" strokeWidth={2} />
      <p className="text-[13px] text-ink-900 lg:leading-[1.35]">{children}</p>
    </div>
  );
}

function CashCard({ order }: { order: Order }) {
  const paid = order.payments.find((p) => p.status === "diterima");
  const text = paid
    ? `Sudah dibayar tunai. Dicatat ${formatFullStamp(paid.confirmedAt ?? paid.createdAt)}.`
    : order.status === "dibatalkan"
      ? "Pesanan dibatalkan sebelum dibayar."
      : "Belum dibayar. Catat pembayaran setelah uang tunai diterima.";
  return (
    <section className={cn("hidden lg:flex lg:flex-col lg:gap-3.5", cardClass)}>
      <h2 className="text-[17px] leading-[1.35] font-bold text-ink-900">Pembayaran tunai</h2>
      <div className="flex h-[200px] flex-col items-center justify-center gap-3 rounded-[12px] bg-ink-50 px-6 text-center">
        <BanknoteIcon className={cn("size-14", paid ? "text-success" : "text-ink-400")} strokeWidth={1.4} />
        <p className="text-sm text-ink-500">{text}</p>
      </div>
      <ExpectedAmount label={paid ? "Nominal diterima" : "Nominal diharapkan"} amount={paid?.amount ?? order.total} />
    </section>
  );
}

/** Tanpa `amount` berarti nominalnya masih dimuat. */
function ExpectedAmount({ label, amount }: { label: string; amount?: number }) {
  return (
    <div className="flex items-center gap-2">
      <p className="flex-1 text-[13px] text-ink-500 lg:text-sm">{label}</p>
      <p className="text-[15px] font-bold text-brand-700 lg:text-xl lg:leading-[1.35]">
        {amount === undefined ? <SkeletonText bar="w-28" /> : formatRupiah(amount)}
      </p>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <p className="w-[110px] shrink-0 text-sm text-ink-500 lg:w-[120px] lg:leading-[1.35]">{label}</p>
      <p className="min-w-0 flex-1 text-sm font-medium text-ink-900 lg:leading-[1.35] lg:break-words">{children}</p>
    </div>
  );
}

/** Kode belum diketahui selama alamat halamannya masih dibaca. */
export function AdminOrderDetailSkeleton({ code }: { code?: string }) {
  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <AdminHeader
        title={code ?? "Pesanan"}
        desktopTitle={code ? `Pesanan ${code}` : "Pesanan"}
        backHref="/admin/pesanan"
        right={<Skeleton className="mr-3 h-[19px] w-32 opacity-60" />}
      />
      <div role="status" className={columnsClass}>
        <span className="sr-only">Memuat pesanan</span>
        <div className={proofColumnClass}>
          <section className={cn("flex flex-col gap-2.5 bg-white p-3 lg:gap-3.5", cardClass)}>
            <SkeletonText className="text-[15px] lg:text-[17px] lg:leading-[1.35]" bar="w-32" />
            <Skeleton className="h-[210px] rounded-xl lg:h-[420px] lg:rounded-[12px]" />
            <ExpectedAmount label="Nominal diharapkan" />
          </section>
          <div className="h-1.5 shrink-0 lg:hidden" />
        </div>
        <div className={infoColumnClass}>
          <div className={cn("flex flex-col lg:gap-2.5", cardClass)}>
            <div className="hidden items-center gap-2 lg:flex">
              <SkeletonText className="flex-1 text-[17px] leading-[1.35]" bar="w-56" />
              <Skeleton className="h-[19px] w-28" />
            </div>
            <Section title="Pelanggan">
              {["Nama", "Telepon", "Pengambilan"].map((label) => (
                <Info key={label} label={label}>
                  <SkeletonText bar="w-32" />
                </Info>
              ))}
            </Section>
            <div aria-hidden className="hidden h-px bg-ink-200 lg:block" />
            <Section title="Produk">
              <div className="flex items-center gap-2">
                <SkeletonText className="flex-1 text-sm lg:leading-[1.35]" bar="w-4/5" />
                <SkeletonText className="text-sm lg:leading-[1.35]" bar="w-20" />
              </div>
              <Skeleton className="h-11 rounded-[10px]" />
            </Section>
          </div>
          <section className={cn("flex flex-col gap-1.5 bg-white p-3", cardClass)}>
            <h2 className="text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">Riwayat status</h2>
            <TimelineSkeleton steps={3} stepClassName={stepClass} />
          </section>
          <StickyBar>
            <Skeleton className="h-[50px] w-full rounded-[10px] lg:h-[52px]" />
          </StickyBar>
        </div>
      </div>
    </div>
  );
}

export function AdminOrderDetail({ code }: { code: string }) {
  const trpc = useTRPC();
  const { data: order, isPending, isError, error, refetch } = useQuery(
    trpc.admin.orders.byCode.queryOptions({ code }, { retry: false }),
  );
  const actions = useOrderActions();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [note, setNote] = useState("");
  const [zoom, setZoom] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelNote, setCancelNote] = useState("");

  if (isPending) return <AdminOrderDetailSkeleton code={code} />;
  if (isError) {
    const notFound = error.data?.code === "NOT_FOUND";
    return (
      <div className="flex flex-1 flex-col">
        <AdminHeader title={code} desktopTitle={`Pesanan ${code}`} backHref="/admin/pesanan" />
        <div className={adminContentClass}>
          {notFound ? (
            <EmptyState
              icon={TriangleAlertIcon}
              title="Pesanan tidak ditemukan"
              description="Kode pesanan ini tidak ada."
              action={
                <MLink href="/admin/pesanan" className="hidden lg:inline-flex">
                  Lihat semua pesanan
                </MLink>
              }
              className={cn(cardClass, "lg:py-14")}
            />
          ) : (
            <ErrorState onRetry={() => refetch()} className={cn(cardClass, "lg:py-14")} />
          )}
        </div>
      </div>
    );
  }

  const proof = order.payments.find((p) => p.proofUrl);
  const steps = buildSteps(order);
  const busy =
    actions.confirmTransfer.isPending ||
    actions.rejectTransfer.isPending ||
    actions.recordCash.isPending ||
    actions.advance.isPending ||
    actions.cancel.isPending;
  const awaiting = order.status === "menunggu_konfirmasi";
  const closeCancel = () => {
    setCancelOpen(false);
    setCancelNote("");
  };
  const canCancel = order.status === "menunggu_pembayaran" || order.status === "menunggu_konfirmasi";
  const cashUnpaid = order.paymentMethod === "tunai" && order.status === "menunggu_pembayaran";
  const soldOut = order.items.filter((i) => i.product.stockPhysical - i.quantity <= 0).map((i) => i.productName);
  const stockWarning = "Setelah pembayaran diterima, stok barang berkurang dan tidak bisa dikembalikan.";
  const noteValid = note.trim().length >= 3;

  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <AdminHeader
        title={order.code}
        desktopTitle={`Pesanan ${order.code}`}
        backHref="/admin/pesanan"
        right={<OrderStatusBadge status={order.status} className="mr-3" />}
      />

      <div className={columnsClass}>
        <div className={proofColumnClass}>
          {order.paymentMethod === "transfer" ? (
            <>
              <section className={cn("flex flex-col gap-2.5 bg-white p-3 lg:gap-3.5", cardClass)}>
                <div className="flex items-center gap-2">
                  <h2 className="flex-1 text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">Bukti transfer</h2>
                  {proof?.proofUrl ? (
                    <button
                      type="button"
                      onClick={() => setZoom(true)}
                      className="hidden items-center gap-1.5 text-[13px] leading-[1.35] font-bold text-brand-600 hover:underline lg:flex"
                    >
                      <EyeIcon className="size-4" strokeWidth={2} />
                      Buka ukuran penuh
                    </button>
                  ) : null}
                </div>
                {proof?.proofUrl ? (
                  <button
                    type="button"
                    aria-label="Perbesar bukti transfer"
                    onClick={() => setZoom(true)}
                    onDoubleClick={() => setZoom(true)}
                    className="relative h-[210px] overflow-hidden rounded-xl bg-toast lg:h-[420px] lg:cursor-zoom-in lg:rounded-[12px] lg:bg-[linear-gradient(145deg,#0F2438,#1C3A57)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={proof.proofUrl} alt="Bukti transfer" className="size-full object-cover lg:object-contain" />
                    <span className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-[14px] bg-[rgba(15,36,56,.75)] px-2.5 py-[5px] text-xs text-white lg:hidden">
                      <EyeIcon className="size-3.5" />
                      Ketuk dua kali untuk memperbesar
                    </span>
                  </button>
                ) : (
                  <p className="rounded-xl bg-ink-50 py-8 text-center text-sm text-ink-500 lg:flex lg:h-[420px] lg:items-center lg:justify-center lg:rounded-[12px]">
                    Belum ada bukti transfer.
                  </p>
                )}
                <ExpectedAmount label="Nominal diharapkan" amount={order.total} />
              </section>
              <div className="h-1.5 shrink-0 lg:hidden" />
            </>
          ) : (
            <CashCard order={order} />
          )}
        </div>

        <div className={infoColumnClass}>
          <div className={cn("flex flex-col lg:gap-2.5", cardClass)}>
            <div className="hidden items-center gap-2 lg:flex">
              <h2 className="min-w-0 flex-1 text-[17px] leading-[1.35] font-bold text-ink-900">Pesanan {order.code}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <Section title="Pelanggan">
              <Info label="Nama">{order.recipientName}</Info>
              <Info label="Telepon">{order.phone}</Info>
              <Info label="Pengambilan">{order.fulfillment === "ambil" ? "Ambil di toko" : "Dikirim"}</Info>
              {order.fulfillment === "kirim" && order.address ? <Info label="Alamat">{order.address}</Info> : null}
            </Section>
            <div aria-hidden className="hidden h-px bg-ink-200 lg:block" />
            <Section title="Produk">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <p className="flex-1 text-sm font-medium text-ink-900 lg:leading-[1.35]">
                    {item.productName} x{item.quantity}
                    {item.product.condition === "bekas" ? <span className="hidden lg:inline"> (bekas)</span> : null}
                  </p>
                  <p className="text-sm font-bold text-ink-900 lg:leading-[1.35]">{formatRupiah(item.unitPrice * item.quantity)}</p>
                </div>
              ))}
              {awaiting ? <Warning className="flex lg:hidden">{stockWarning}</Warning> : null}
              <MLink href={`/admin/pesanan/${order.code}/invoice`} variant="outline" size="sm" block>
                <FileTextIcon className="size-[18px]" />
                Lihat invoice
              </MLink>
            </Section>
          </div>

          <section className={cn("flex flex-col gap-1.5 bg-white p-3", cardClass)}>
            <h2 className="text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">Riwayat status</h2>
            <ol className="flex flex-col pt-1.5">
              {steps.map((step, i) => {
                const dot =
                  step.state === "done"
                    ? "bg-success"
                    : step.state === "failed"
                      ? "bg-error"
                      : step.state === "current"
                        ? "bg-brand-600 shadow-[0_0_0_5px_var(--color-brand-100)]"
                        : "bg-ink-300";
                return (
                  <li key={step.key} className={cn("relative flex gap-3", stepClass, step.phoneOnly && "lg:hidden")}>
                    <span className={cn("z-10 flex size-6 shrink-0 items-center justify-center rounded-full", dot)}>
                      {step.state === "done" ? <CheckIcon className="size-4 text-white" strokeWidth={3} /> : null}
                      {step.state === "failed" ? <XIcon className="size-4 text-white" strokeWidth={3} /> : null}
                      {step.state === "current" ? <span className="size-2 rounded-full bg-white" /> : null}
                    </span>
                    {i === steps.length - 1 ? null : (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-[26px] -bottom-1 left-[11px] w-0.5",
                          step.state === "done" ? "bg-success" : "bg-[#DCE3EA]",
                          steps[i + 1].phoneOnly && "lg:hidden",
                        )}
                      />
                    )}
                    <div className="flex min-w-0 flex-col gap-0.5 break-words">
                      <p className={cn("text-sm font-bold lg:leading-[1.35]", step.state === "upcoming" ? "text-ink-500" : "text-ink-900")}>
                        {step.label}
                      </p>
                      {step.note ? <p className="text-xs text-ink-500 lg:leading-[1.35]">{step.note}</p> : <p className="h-4" />}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {awaiting || cashUnpaid ? (
            <Warning className="hidden lg:flex">
              {stockWarning}
              {soldOut.length > 0 ? ` Stok ${soldOut.join(", ")} akan menjadi 0.` : null}
            </Warning>
          ) : null}

          <StickyBar className="lg:gap-3">
            {awaiting ? (
              <div className="flex w-full flex-col gap-2 lg:gap-2.5">
                <div className="flex gap-2.5 lg:gap-3">
                  <MButton variant="dangerOutline" size="lg" className="flex-1 lg:h-[52px]" disabled={busy} onClick={() => setRejectOpen(true)}>
                    <XIcon className="size-[18px]" />
                    <span>
                      Tolak<span className="hidden lg:inline"> bukti</span>
                    </span>
                  </MButton>
                  <MButton
                    variant="success"
                    size="lg"
                    className="flex-1 lg:h-[52px] lg:flex-[1.4]"
                    loading={actions.confirmTransfer.isPending}
                    disabled={busy}
                    onClick={() => actions.confirmTransfer.mutate({ code: order.code })}
                  >
                    <CheckIcon className="size-[18px]" />
                    Terima pembayaran
                  </MButton>
                </div>
                <MButton variant="outline" size="sm" className="w-full text-brand-700 lg:h-10" disabled={busy} onClick={() => setCancelOpen(true)}>
                  Batalkan pesanan
                </MButton>
              </div>
            ) : order.status === "menunggu_pembayaran" ? (
              <>
                {canCancel ? (
                  <MButton variant="dangerOutline" size="lg" className="flex-1 lg:h-[52px]" disabled={busy} onClick={() => setCancelOpen(true)}>
                    Batalkan
                  </MButton>
                ) : null}
                {order.paymentMethod === "tunai" ? (
                  <MButton
                    variant="success"
                    size="lg"
                    className="flex-1 lg:h-[52px] lg:flex-[1.4]"
                    loading={actions.recordCash.isPending}
                    disabled={busy}
                    onClick={() => actions.recordCash.mutate({ code: order.code })}
                  >
                    <CheckIcon className="size-[18px]" />
                    Catat tunai
                  </MButton>
                ) : null}
              </>
            ) : order.status === "dibayar" || order.status === "diproses" ? (
              <MButton
                size="lg"
                block
                className="lg:h-[52px]"
                loading={actions.advance.isPending}
                disabled={busy}
                onClick={() =>
                  actions.advance.mutate({ code: order.code, to: order.status === "dibayar" ? "diproses" : "selesai" })
                }
              >
                <PackageIcon className="size-[18px]" />
                {order.status === "dibayar" ? "Tandai diproses" : "Tandai selesai"}
              </MButton>
            ) : (
              <p className="flex-1 text-center text-sm text-ink-500">Pesanan sudah ditutup.</p>
            )}
          </StickyBar>
        </div>
      </div>

      <SheetRoot open={rejectOpen} onOpenChange={setRejectOpen}>
        <BottomSheet title="Tolak bukti transfer" className="lg:rounded-[16px] lg:max-w-[576px] lg:gap-3.5 lg:overflow-y-auto lg:p-7">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4 lg:h-auto lg:p-0">
            <p className="flex-1 text-[17px] font-bold text-ink-900 lg:text-xl lg:leading-[1.35]">Tolak bukti transfer</p>
            <SheetClose aria-label="Tutup" className="flex lg:hidden size-10 items-center justify-center rounded-full text-ink-500">
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="flex flex-col gap-3 px-4 py-1 lg:gap-3.5 lg:p-0">
            <p className="text-[13px] text-ink-500 lg:text-sm lg:leading-[1.35]">
              Pelanggan perlu mengirim ulang bukti transfer. Status pesanan kembali ke Menunggu pembayaran.
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reject-note" className="text-[13px] font-medium text-ink-900">
                Catatan untuk pelanggan
              </label>
              <textarea
                id="reject-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={300}
                className={cn(
                  "h-24 resize-none rounded-[10px] bg-white px-3 py-2.5 text-[15px] text-ink-900 outline-none lg:h-[100px] lg:border-error",
                  noteValid ? "border-2 border-brand-600" : "border-2 border-error",
                )}
              />
              <p className={cn("flex items-center gap-1 text-xs", noteValid ? "text-ink-500" : "font-medium text-error")}>
                <CheckIcon className="size-3.5 lg:hidden" />
                Catatan wajib diisi
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setNote(reason)}
                  className="rounded-[14px] border-[1.5px] border-ink-200 px-2.5 py-1.5 text-xs font-bold text-brand-700"
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px] lg:border-t-0 lg:p-0">
            <MButton variant="outline" size="lg" className="w-[110px] lg:w-[101px] lg:shrink-0" onClick={() => setRejectOpen(false)}>
              Batal
            </MButton>
            <MButton
              variant="danger"
              size="lg"
              block
              disabled={!noteValid}
              loading={actions.rejectTransfer.isPending}
              onClick={() =>
                actions.rejectTransfer.mutate(
                  { code: order.code, note: note.trim() },
                  {
                    onSuccess: () => {
                      setRejectOpen(false);
                      setNote("");
                    },
                  },
                )
              }
            >
              <XIcon className="size-[18px]" />
              Tolak bukti
            </MButton>
          </div>
        </BottomSheet>
      </SheetRoot>

      <SheetRoot
        open={cancelOpen}
        onOpenChange={(open) => (open ? setCancelOpen(true) : closeCancel())}
      >
        <BottomSheet title="Batalkan pesanan" className="lg:rounded-[16px]">
          <div className="flex flex-col gap-3 px-4 pt-2 pb-5">
            <p className="text-[17px] font-bold text-ink-900">Batalkan pesanan?</p>
            <p className="text-sm text-ink-500">Pesanan {order.code} dibatalkan. Barang kembali tersedia.</p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cancel-note" className="text-[13px] font-medium text-ink-900">
                Catatan pembatalan (opsional)
              </label>
              <textarea
                id="cancel-note"
                value={cancelNote}
                onChange={(e) => setCancelNote(e.target.value)}
                maxLength={300}
                className="h-24 resize-none rounded-[10px] border-2 border-brand-600 bg-white px-3 py-2.5 text-[15px] text-ink-900 outline-none lg:h-[100px]"
              />
            </div>
            <div className="flex gap-2.5">
              <MButton variant="outline" className="flex-1" onClick={closeCancel}>
                Kembali
              </MButton>
              <MButton
                variant="danger"
                className="flex-1"
                loading={actions.cancel.isPending}
                onClick={() =>
                  actions.cancel.mutate(
                    { code: order.code, note: cancelNote.trim() || undefined },
                    { onSuccess: closeCancel },
                  )
                }
              >
                Batalkan pesanan
              </MButton>
            </div>
          </div>
        </BottomSheet>
      </SheetRoot>

      <SheetRoot open={zoom} onOpenChange={setZoom}>
        <BottomSheet title="Bukti transfer" className="lg:w-fit lg:rounded-[16px] lg:pb-5 lg:max-w-[min(1100px,90vw)] lg:min-w-[480px]">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4">
            <p className="flex-1 text-[17px] font-bold text-ink-900">Bukti transfer</p>
            <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500">
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="overflow-auto px-4 pb-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {proof?.proofUrl ? <img src={proof.proofUrl} alt="Bukti transfer" className="w-full rounded-xl lg:mx-auto lg:w-auto lg:max-w-full" /> : null}
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
