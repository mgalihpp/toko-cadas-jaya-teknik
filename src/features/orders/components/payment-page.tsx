"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  CameraIcon,
  CopyIcon,
  ImageIcon,
  InfoIcon,
  LandmarkIcon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { MButton, MLink } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { TopBar } from "@/components/mobile/top-bar";
import { OrderStatusBadge } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ProductThumb } from "@/features/cart";
import { CheckoutStepper, type CheckoutStep } from "@/features/checkout/components/checkout-stepper";
import { formatRupiah } from "@/lib/format";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { PROOF_ACCEPT, PROOF_MAX_BYTES } from "../constants";
import { useOrder, useSubmitProof } from "../hooks/use-orders";
import { PaymentCountdown, PaymentCountdownSkeleton } from "./payment-countdown";
import { usePaymentFileDrop } from "./payment-file-drop";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

type Rejected = { name: string; size: number; message: string; title: string; preview: string | null };

function validate(file: File): { title: string; message: string } | null {
  if (!PROOF_ACCEPT.includes(file.type)) {
    return { title: "Format tidak didukung", message: "Gunakan foto JPG, PNG, atau WebP." };
  }
  if (file.size > PROOF_MAX_BYTES) {
    return {
      title: "Berkas terlalu besar",
      message: `Ukuran berkas ${formatSize(file.size)}. Kompres atau pilih foto lain di bawah 2 MB.`,
    };
  }
  return null;
}

function SheetHeader({ title }: { title: string }) {
  return (
    <div className="flex h-12 items-center gap-1 pr-2 pl-4 lg:h-auto lg:p-0">
      <p className="flex-1 text-[17px] font-bold text-ink-900 lg:text-xl lg:leading-[1.35]">{title}</p>
      <SheetClose aria-label="Tutup" className="flex size-10 items-center justify-center rounded-full text-ink-500 lg:hidden">
        <XIcon className="size-6" strokeWidth={1.8} />
      </SheetClose>
    </div>
  );
}

const cardClass = "lg:gap-3.5 lg:rounded-[12px] lg:border lg:border-ink-200 lg:p-5";
const columnsClass =
  "lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-6 lg:pb-0 xl:grid-cols-[minmax(0,1fr)_422px]";
const SEND_FAILED = "Bukti transfer gagal dikirim. Periksa koneksi internet, lalu coba lagi.";

const summaryClass = cn(
  "flex flex-col items-center gap-2 bg-white px-4 py-[18px] lg:col-start-2 lg:row-start-1 lg:items-stretch lg:leading-[1.35]",
  cardClass,
);
const mainColumnClass = "flex flex-col lg:col-start-1 lg:row-start-1 lg:min-w-0 lg:gap-[18px]";
const sectionClass = cn("flex flex-col gap-2.5 bg-white p-3", cardClass);
const sectionTitleClass = "text-[15px] font-bold text-ink-900 lg:text-lg lg:leading-[1.35]";
const bankRowClass = "flex items-center gap-2.5 lg:gap-4 lg:leading-[1.35]";
const bankNumberClass = "text-lg lg:text-[26px] lg:leading-[1.35]";

/** Tanpa `code` berarti kode dari URL belum terbaca. */
function PaymentHeader({ code, step = "Pembayaran" }: { code?: string; step?: CheckoutStep }) {
  return (
    <>
      <TopBar
        title="Pembayaran"
        backHref={code ? `/pesanan/${code}` : "/pesanan"}
        cart={false}
        right={
          <span className="px-3 text-xs font-medium text-ink-500">{code ?? <SkeletonText bar="w-24" />}</span>
        }
        className="lg:hidden"
      />
      <h1 className="sr-only hidden lg:block">Pembayaran</h1>
      <CheckoutStepper current={step} />
    </>
  );
}

function BankIcon() {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 lg:size-14 lg:rounded-[12px]">
      <LandmarkIcon className="size-6 text-brand-600 lg:size-[30px]" strokeWidth={2} />
    </span>
  );
}

function BankRowSkeleton() {
  return (
    <div className={bankRowClass}>
      <BankIcon />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <SkeletonText className="text-sm" bar="w-12" />
        <SkeletonText className={bankNumberClass} bar="w-32 lg:w-60" />
        <SkeletonText className="text-[13px]" bar="w-36" />
      </div>
      <Skeleton className="h-[38px] w-[78px] rounded-lg lg:w-[122px]" />
    </div>
  );
}

/** Susunannya mengikuti pesanan transfer yang belum dibayar, alasan utama halaman ini dibuka. */
export function PaymentSkeleton({ code }: { code?: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <span className="sr-only">Memuat pembayaran</span>
      <PaymentHeader code={code} />
      <div className={cn("flex flex-col", columnsClass)}>
        <div className={summaryClass}>
          <p className="text-[13px] text-ink-500">Total yang harus ditransfer</p>
          <SkeletonText className="text-[30px] leading-[1.35] lg:text-[36px]" bar="w-48" />
          <PaymentCountdownSkeleton />
          <p className="text-xs text-ink-500 lg:hidden">Barang kami sisihkan sampai batas waktu pembayaran.</p>
          <div className="hidden flex-col gap-3.5 lg:flex">
            <div className="h-px bg-ink-200" />
            <div className="flex items-center gap-2 text-sm">
              <span className="flex-1 text-ink-500">Kode pesanan</span>
              <span className="font-bold text-ink-900">{code ?? <SkeletonText bar="w-32" />}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="flex-1 text-ink-500">Status</span>
              <Skeleton className="h-[19px] w-36" />
            </div>
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-12 rounded-lg" />
              <SkeletonText className="flex-1 text-[13px]" bar="w-4/5" />
            </div>
          </div>
        </div>
        <div className="h-1.5 lg:hidden" />

        <div className={mainColumnClass}>
          <div className={sectionClass}>
            <h2 className={sectionTitleClass}>Transfer ke rekening</h2>
            <BankRowSkeleton />
            <div className="flex items-center gap-2.5 rounded-[10px] border border-info-border bg-info-soft px-2.5 py-2 lg:p-3">
              <InfoIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
              <p className="text-[13px] text-ink-900">
                Pastikan nominal transfer sama persis
                <span className="lg:hidden"> dengan total di atas.</span>
              </p>
            </div>
          </div>
          <div className="h-1.5 lg:hidden" />

          <div className={sectionClass}>
            <h2 className={sectionTitleClass}>Bukti transfer</h2>
            <Skeleton className="h-[132px] rounded-xl lg:h-[204px] lg:rounded-[12px]" />
            <Skeleton className="hidden h-[52px] w-[260px] rounded-[10px] lg:block" />
          </div>
          <div className="h-1.5 lg:hidden" />

          <div className="flex items-center gap-2 bg-white p-3 lg:hidden">
            <p className="flex-1 text-sm text-ink-500">Status pesanan</p>
            <Skeleton className="h-[19px] w-36" />
          </div>
        </div>
      </div>
      <StickyBar className="lg:hidden">
        <Skeleton className="h-[50px] flex-1 rounded-[10px]" />
      </StickyBar>
    </div>
  );
}

export function PaymentPage({ code }: { code: string }) {
  const router = useRouter();
  const trpc = useTRPC();
  const isDesktop = useIsDesktop();
  const { data: order, isPending, isError, refetch } = useOrder(code);
  const { data: settings, isPending: settingsPending } = useQuery(trpc.settings.get.queryOptions());
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [rejected, setRejected] = useState<Rejected | null>(null);
  const submitProof = useSubmitProof();
  const { startUpload, isUploading } = useUploadThing("paymentProof", {
    onUploadProgress: setProgress,
  });
  const busy = isUploading || submitProof.isPending;
  const handleExpire = useCallback(() => void refetch(), [refetch]);
  const { dragging, dropProps } = usePaymentFileDrop(pick, !busy);

  /** Desktop langsung membuka pemilih berkas, HP menawarkan kamera atau galeri. */
  function choose() {
    if (isDesktop) galleryRef.current?.click();
    else setPickerOpen(true);
  }

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setProgress(0);
  }

  function pick(candidate: File | undefined) {
    if (!candidate || busy) return;
    const problem = validate(candidate);
    setPickerOpen(false);
    if (problem) {
      reset();
      setRejected({
        name: candidate.name,
        size: candidate.size,
        ...problem,
        preview: candidate.type.startsWith("image/") ? URL.createObjectURL(candidate) : null,
      });
      setUploadOpen(true);
      return;
    }
    reset();
    setRejected(null);
    setUploadOpen(false);
    setFile(candidate);
    setPreview(URL.createObjectURL(candidate));
  }

  async function send() {
    if (!file) return;
    setUploadOpen(true);
    setRejected(null);
    try {
      const res = await startUpload([file]);
      const uploaded = res?.[0]?.serverData;
      if (!uploaded) throw new Error(SEND_FAILED);
      await submitProof.mutateAsync({ code, proofUrl: uploaded.url, proofKey: uploaded.key });
      toast.success("Bukti transfer terkirim. Toko akan memeriksanya segera.");
      setUploadOpen(false);
      router.replace(`/pesanan/${code}`);
    } catch (err) {
      setProgress(0);
      setRejected({
        name: file.name,
        size: file.size,
        title: "Unggah gagal",
        message: err instanceof Error && err.message ? err.message : SEND_FAILED,
        preview,
      });
    }
  }

  if (isPending) return <PaymentSkeleton code={code} />;
  if (isError || !order) {
    return (
      <div className="flex flex-1 flex-col">
        <PaymentHeader code={code} />
        <div className="flex flex-col items-center gap-3 p-6 lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:py-[90px]">
          <p className="text-center text-sm text-ink-500 lg:text-[15px]">Pesanan tidak ditemukan.</p>
          <MLink href="/pesanan" variant="outline" className="hidden lg:inline-flex">
            Lihat pesanan saya
          </MLink>
        </div>
      </div>
    );
  }

  const awaiting = order.paymentMethod === "transfer" && order.status === "menunggu_pembayaran";
  if (!awaiting) {
    return (
      <div className="flex flex-1 flex-col">
        <PaymentHeader code={code} step={order.status === "menunggu_pembayaran" ? "Pembayaran" : "Selesai"} />
        <div className="flex flex-col items-center gap-3 bg-white px-4 py-8 lg:rounded-[12px] lg:border lg:border-ink-200 lg:py-[90px]">
          <OrderStatusBadge status={order.status} />
          <p className="text-center text-sm text-ink-500 lg:text-[15px]">
            Pesanan ini tidak memerlukan pembayaran transfer saat ini.
          </p>
          <MButton variant="outline" onClick={() => router.replace(`/pesanan/${code}`)}>
            Lihat detail pesanan
          </MButton>
        </div>
      </div>
    );
  }

  const banks = [...(settings?.bankAccounts ?? [])].sort((a, b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)));

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Nomor rekening disalin");
    } catch {
      toast.error("Gagal menyalin nomor rekening");
    }
  }

  const first = order.items[0];
  const more = order.items.length - 1;

  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <PaymentHeader code={code} />
      <div className={cn("flex flex-col", columnsClass)}>
        <section
          aria-label="Ringkasan pembayaran"
          className={cn(summaryClass, "lg:sticky lg:top-[104px]")}
        >
          <p className="text-[13px] text-ink-500">Total yang harus ditransfer</p>
          <p className="text-[30px] leading-[1.35] font-bold text-brand-700 lg:text-[36px]">
            {formatRupiah(order.total)}
          </p>
          {order.expiresAt ? <PaymentCountdown expiresAt={order.expiresAt} onExpire={handleExpire} /> : null}
          <p className="text-xs text-ink-500 lg:hidden">Barang kami sisihkan sampai batas waktu pembayaran.</p>
          <div className="hidden flex-col gap-3.5 lg:flex">
            <div className="h-px bg-ink-200" />
            <div className="flex items-center gap-2 text-sm">
              <span className="flex-1 text-ink-500">Kode pesanan</span>
              <Link href={`/pesanan/${order.code}`} className="font-bold text-ink-900 hover:text-brand-600 hover:underline">
                {order.code}
              </Link>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="flex-1 text-ink-500">Status</span>
              <OrderStatusBadge status={order.status} className="lg:[&>svg]:block" />
            </div>
            {first ? (
              <div className="flex items-center gap-2.5">
                <ProductThumb src={first.image} alt="" className="size-12" />
                <p className="flex-1 text-[13px] font-medium text-ink-900">
                  {first.productName}
                  {more > 0 ? ` dan ${more} produk lain` : ""}
                </p>
              </div>
            ) : null}
          </div>
        </section>
        <div className="h-1.5 lg:hidden" />

        <div className={mainColumnClass}>
          <section className={sectionClass}>
            <h2 className={sectionTitleClass}>Transfer ke rekening</h2>
            {settingsPending ? (
              <BankRowSkeleton />
            ) : banks.length === 0 ? (
              <p className="text-sm text-ink-500">Rekening tujuan belum diatur. Hubungi toko.</p>
            ) : (
              banks.map((bank, index) => (
                <div
                  key={`${bank.bank}-${bank.number}`}
                  className={cn(
                    bankRowClass,
                    index > 0 && "lg:border-t lg:border-ink-200 lg:pt-3.5",
                  )}
                >
                  <BankIcon />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-sm font-bold text-ink-900">{bank.bank}</p>
                    <p className={cn(bankNumberClass, "font-bold tracking-[0.5px] text-brand-700 lg:tracking-[1px] lg:break-all")}>
                      {bank.number}
                    </p>
                    <p className="text-[13px] text-ink-500">a.n. {bank.holder}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(bank.number)}
                    aria-label={`Salin nomor rekening ${bank.bank}`}
                    className="flex shrink-0 items-center gap-1 rounded-lg border-[1.5px] border-brand-600 px-2.5 py-2 text-[13px] font-bold text-brand-700 lg:px-4 lg:py-[9px] lg:hover:bg-brand-50"
                  >
                    <CopyIcon className="size-4 lg:hidden" />
                    <span>
                      Salin<span className="hidden lg:inline"> nomor</span>
                    </span>
                  </button>
                </div>
              ))
            )}
            <div className="flex items-center gap-2.5 rounded-[10px] border border-info-border bg-info-soft px-2.5 py-2 lg:p-3">
              <InfoIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
              <p className="text-[13px] text-ink-900">
                Pastikan nominal transfer sama persis
                <span className="lg:hidden"> dengan total di atas.</span>
                <span className="hidden lg:inline">: {formatRupiah(order.total)}.</span>
              </p>
            </div>
          </section>
          <div className="h-1.5 lg:hidden" />

          <section className={sectionClass}>
            <h2 className={sectionTitleClass}>Bukti transfer</h2>
            <button
              type="button"
              onClick={choose}
              {...dropProps}
              className={cn(
                "relative flex h-[132px] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border-2 border-dashed border-brand-500 bg-brand-50 lg:rounded-[12px] lg:h-[204px] lg:gap-2 lg:leading-[1.35] lg:hover:bg-brand-100",
                dragging && "border-solid bg-brand-100",
              )}
            >
              {preview && file ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Bukti transfer yang dipilih"
                    className="absolute inset-0 size-full object-contain lg:static lg:h-[140px] lg:w-auto lg:max-w-[90%]"
                  />
                  <span className="hidden max-w-[90%] truncate text-[13px] text-ink-500 lg:block">
                    {file.name} · {formatSize(file.size)} · Klik untuk mengganti
                  </span>
                </>
              ) : (
                <>
                  <UploadIcon className="size-[30px] text-brand-600 lg:size-10" strokeWidth={1.8} />
                  <span className="text-[15px] font-bold text-brand-700 lg:hidden">Ketuk untuk pilih bukti</span>
                  <span className="hidden text-base font-bold text-brand-700 lg:inline">
                    {dragging ? "Lepaskan berkas di sini" : "Tarik berkas ke sini atau klik untuk memilih"}
                  </span>
                  <span className="text-xs text-ink-500 lg:text-[13px]">JPG, PNG, atau WebP · maksimal 2 MB</span>
                </>
              )}
            </button>
            <MButton
              className="hidden h-[52px] w-[260px] lg:inline-flex"
              disabled={busy}
              onClick={() => (file ? send() : choose())}
            >
              <UploadIcon className="size-[18px]" />
              {file ? "Kirim bukti transfer" : "Unggah bukti transfer"}
            </MButton>
          </section>
          <div className="h-1.5 lg:hidden" />

          <section className="flex items-center gap-2 bg-white p-3 lg:hidden">
            <p className="flex-1 text-sm text-ink-500">Status pesanan</p>
            <OrderStatusBadge status={order.status} />
          </section>
        </div>
      </div>

      <StickyBar className="lg:hidden">
        <MButton
          size="lg"
          block
          disabled={busy}
          onClick={() => (file ? send() : choose())}
        >
          <UploadIcon className="size-[18px]" />
          {file ? "Kirim bukti transfer" : "Unggah bukti transfer"}
        </MButton>
      </StickyBar>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept={PROOF_ACCEPT.join(",")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <SheetRoot open={pickerOpen} onOpenChange={setPickerOpen}>
        <BottomSheet title="Pilih bukti transfer">
          <SheetHeader title="Pilih bukti transfer" />
          <div className="flex flex-col gap-3 px-4 pt-1 pb-6">
            <div className="flex gap-2.5">
              {(
                [
                  ["Kamera", CameraIcon, cameraRef],
                  ["Galeri", ImageIcon, galleryRef],
                ] as const
              ).map(([label, Icon, ref]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => ref.current?.click()}
                  className="flex h-[88px] flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-ink-200"
                >
                  <Icon className="size-7 text-brand-600" strokeWidth={1.8} />
                  <span className="text-sm font-bold text-ink-900">{label}</span>
                </button>
              ))}
            </div>
            <p className="text-[13px] text-ink-500">Format JPG, PNG, atau WebP, maksimal 2 MB.</p>
          </div>
        </BottomSheet>
      </SheetRoot>

      <SheetRoot
        open={uploadOpen}
        onOpenChange={(open) => {
          if (!open && busy) return;
          setUploadOpen(open);
        }}
      >
        <BottomSheet title="Unggah bukti" className="lg:max-w-[576px] lg:gap-4 lg:rounded-xl lg:p-7">
          <SheetHeader title={rejected ? "Unggah bukti" : "Unggah bukti transfer"} />
          <div className="flex flex-col gap-3 px-4 pt-1 pb-3 lg:gap-4 lg:p-0">
            {rejected ? (
              <>
                <div className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3">
                  <AlertCircleIcon className="size-5 shrink-0 text-error lg:hidden" strokeWidth={2} />
                  <TriangleAlertIcon className="hidden size-5 shrink-0 text-error lg:block" strokeWidth={2} />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-bold text-error">{rejected.title}</p>
                    <p className="text-[13px] text-ink-900">{rejected.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-[1.5px] border-error-border bg-white p-2.5 lg:rounded-[12px] lg:gap-3.5 lg:p-3">
                  <div className="size-16 lg:size-[72px] shrink-0 overflow-hidden rounded-lg bg-ink-100">
                    {rejected.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={rejected.preview} alt="" className="size-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="truncate text-sm font-medium text-ink-900">{rejected.name}</p>
                    <p className="text-xs font-bold text-error">{formatSize(rejected.size)} · Gagal diunggah</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus berkas"
                    onClick={() => {
                      setRejected(null);
                      setUploadOpen(false);
                    }}
                    className="text-ink-500"
                  >
                    <XIcon className="size-5" />
                  </button>
                </div>
              </>
            ) : file ? (
              <>
                <div className="flex items-center gap-3 lg:gap-4">
                  <div className="size-[84px] lg:size-24 shrink-0 overflow-hidden rounded-[10px] bg-ink-100">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={preview} alt="" className="size-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px] lg:gap-1 lg:leading-[1.35]">
                    <p className="truncate text-sm font-medium text-ink-900">{file.name}</p>
                    <p className="text-xs text-ink-500">{formatSize(file.size)}</p>
                    <div className="h-2 overflow-hidden rounded bg-brand-100 lg:mt-1.5">
                      <div
                        className="h-full rounded bg-brand-600 transition-[width]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs font-bold text-brand-700 lg:text-[13px]">Mengunggah… {Math.round(progress)}%</p>
                  </div>
                </div>
                <div className="flex gap-2.5 rounded-[10px] border border-info-border bg-info-soft p-3">
                  <InfoIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
                  <p className="text-[13px] text-ink-900">
                    Setelah kamu kirim, toko akan memeriksa bukti transfermu. Status pesanan akan menjadi Menunggu konfirmasi.
                  </p>
                </div>
              </>
            ) : null}
          </div>
          <div className="flex flex-col gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px] lg:border-0 lg:p-0">
            {rejected ? (
              <MButton
                size="lg"
                block
                onClick={() => {
                  // Di desktop dialog tetap terbuka sampai ada foto pengganti.
                  if (!isDesktop) {
                    setUploadOpen(false);
                    setRejected(null);
                  }
                  choose();
                }}
              >
                <ImageIcon className="size-[18px]" />
                Pilih foto lain
              </MButton>
            ) : (
              <MButton
                size="lg"
                block
                loading
                className="bg-brand-700 lg:disabled:bg-brand-700 lg:disabled:text-white"
              >
                Mengunggah…
              </MButton>
            )}
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
