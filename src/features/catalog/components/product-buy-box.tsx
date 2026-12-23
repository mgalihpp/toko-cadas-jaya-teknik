"use client";

import { useQuery } from "@tanstack/react-query";
import { HeartIcon, MessageSquareIcon, MinusIcon, PlusIcon, Share2Icon, ShoppingCartIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetClose, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { setPreferredFulfillment, type Fulfillment } from "@/features/checkout/preference";
import { useFavoriteIds, useToggleFavorite } from "@/features/favorites";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toWhatsAppNumber } from "@/lib/whatsapp";
import { useTRPC } from "@/trpc/client";
import { useAddToCart } from "../hooks/use-add-to-cart";
import type { ProductDetail } from "../types";
import { shareProduct } from "./product-detail-share";
import { ProductImage } from "./product-image";

function Stepper({
  value,
  max,
  disabled,
  onChange,
}: {
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const btn = "flex size-[34px] items-center justify-center text-brand-700 disabled:text-ink-300";
  return (
    <div className="flex h-9 items-center overflow-hidden rounded-lg border-[1.5px] border-ink-200">
      <button
        type="button"
        aria-label="Kurangi jumlah"
        className={btn}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon className="size-[18px]" strokeWidth={2} />
      </button>
      <span className="w-9 text-center text-[15px] font-bold text-ink-900" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Tambah jumlah"
        className={btn}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon className="size-[18px]" strokeWidth={2} />
      </button>
    </div>
  );
}

const FULFILLMENTS: [Fulfillment, string][] = [
  ["kirim", "Dikirim"],
  ["ambil", "Ambil di toko"],
];

function FulfillmentChoice({
  value,
  onChange,
  disabled,
  className,
}: {
  value: Fulfillment;
  onChange: (value: Fulfillment) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Cara menerima barang" className="flex gap-2">
      {FULFILLMENTS.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          disabled={disabled}
          onClick={() => onChange(option)}
          className={cn(
            "h-[38px] rounded-lg border-[1.5px] px-4 text-sm disabled:cursor-not-allowed disabled:opacity-50",
            value === option
              ? "border-brand-600 bg-brand-100 font-bold text-brand-700"
              : "border-ink-200 bg-white font-medium text-ink-900",
            className,
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SaveAndShare({ product }: { product: ProductDetail }) {
  const favorited = useFavoriteIds().has(product.id);
  const toggleFavorite = useToggleFavorite();
  const action = "flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-brand-700";
  return (
    <div className="mt-1 flex items-center gap-4">
      <button type="button" onClick={() => toggleFavorite(product.id)} className={action}>
        <HeartIcon className={cn("size-5", favorited && "fill-error text-error")} strokeWidth={1.8} />
        {favorited ? "Tersimpan di favorit" : "Simpan ke favorit"}
      </button>
      <button type="button" onClick={() => shareProduct(product.name)} className={action}>
        <Share2Icon className="size-5" strokeWidth={1.8} />
        Bagikan
      </button>
    </div>
  );
}

export function ProductBuyBar({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const trpc = useTRPC();
  const { data: settings } = useQuery(trpc.settings.get.queryOptions());
  const available = Math.max(0, Number(product.available));
  const soldOut = available <= 0;
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<"add" | "buy">("add");
  const [quantity, setQuantity] = useState(1);
  const [fulfillment, setFulfillment] = useState<Fulfillment>("ambil");
  const { addToCart, isPending, isSessionLoading } = useAddToCart();
  const qty = Math.min(Math.max(quantity, 1), Math.max(available, 1));
  const phone = settings?.phone.trim() ?? "";

  function openSheet(kind: "add" | "buy") {
    setIntent(kind);
    setOpen(true);
  }

  async function submit(kind: "add" | "buy") {
    setIntent(kind);
    const ok = await addToCart(product.id, qty);
    if (!ok) return;
    setPreferredFulfillment(fulfillment);
    setOpen(false);
    if (kind === "buy") {
      router.push("/keranjang");
      return;
    }
    toast.success("Produk dimasukkan ke keranjang.", {
      action: { label: "Lihat keranjang", onClick: () => router.push("/keranjang") },
    });
  }

  return (
    <>
      <div className="hidden flex-col gap-3.5 lg:flex">
        <div className="h-px bg-ink-200" />
        <div className="flex items-center gap-2">
          <p className="w-[110px] shrink-0 text-sm text-ink-500">Pengambilan</p>
          <FulfillmentChoice
            value={fulfillment}
            onChange={setFulfillment}
            disabled={soldOut}
            className="h-[42px] px-[18px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <p className="w-[106px] shrink-0 text-sm text-ink-500">Jumlah</p>
          <Stepper value={qty} max={available} disabled={isPending || soldOut} onChange={setQuantity} />
          <p className="text-[13px] text-ink-500">{soldOut ? "Stok habis" : `Maks ${available} unit`}</p>
        </div>
        <div className="mt-2 flex gap-3">
          <MButton
            variant="outline"
            className={cn(
              "h-[54px] max-w-60 min-w-0 flex-1 px-2 enabled:hover:bg-brand-50",
              !soldOut && "disabled:border-brand-600 disabled:text-brand-700",
            )}
            loading={isPending && intent === "add"}
            disabled={soldOut || isPending || isSessionLoading}
            onClick={() => submit("add")}
          >
            {isPending && intent === "add" ? (
              "Menambahkan…"
            ) : (
              <>
                <ShoppingCartIcon className="size-[18px]" />
                Masukkan keranjang
              </>
            )}
          </MButton>
          <MButton
            className={cn(
              "h-[54px] max-w-60 min-w-0 flex-1 px-2 enabled:hover:bg-brand-700",
              !soldOut && "disabled:bg-brand-600 disabled:text-white",
            )}
            loading={isPending && intent === "buy"}
            disabled={soldOut || isPending || isSessionLoading}
            onClick={() => submit("buy")}
          >
            {soldOut ? "Stok habis" : isPending && intent === "buy" ? "Menambahkan…" : "Beli sekarang"}
          </MButton>
        </div>
        <SaveAndShare product={product} />
      </div>

      <StickyBar className="lg:hidden">
        {phone ? (
          <a
            href={`https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(`Halo, saya tertarik dengan ${product.name}`)}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Hubungi toko"
            className="flex size-[52px] shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-brand-600 text-brand-600"
          >
            <MessageSquareIcon className="size-6" strokeWidth={1.8} />
          </a>
        ) : null}
        <MButton
          variant="outline"
          className="h-[52px] min-w-0 flex-auto gap-1.5 px-2 text-sm"
          disabled={soldOut}
          onClick={() => openSheet("add")}
        >
          <ShoppingCartIcon className="size-[18px]" />
          Masukkan keranjang
        </MButton>
        <MButton className="h-[52px] min-w-0 flex-auto px-2 text-sm" disabled={soldOut} onClick={() => openSheet("buy")}>
          {soldOut ? "Stok habis" : "Beli sekarang"}
        </MButton>
      </StickyBar>

      <SheetRoot open={open} onOpenChange={setOpen}>
        <BottomSheet title="Tambah ke keranjang">
          <div className="flex h-12 items-center gap-1 pr-2 pl-4">
            <p className="flex-1 text-[17px] font-bold text-ink-900">Tambah ke keranjang</p>
            <SheetClose
              aria-label="Tutup"
              className="flex size-10 items-center justify-center rounded-full text-ink-500"
            >
              <XIcon className="size-6" strokeWidth={1.8} />
            </SheetClose>
          </div>
          <div className="flex flex-col gap-3 px-4 py-1">
            <div className="flex items-center gap-3">
              <div className="size-[72px] shrink-0 overflow-hidden rounded-[10px] bg-ink-100">
                <ProductImage
                  src={product.images[0]?.url}
                  alt=""
                  className="size-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xl font-bold text-brand-700">{formatRupiah(product.price)}</p>
                <p className="text-[13px] text-ink-500">Stok tersedia: {available} unit</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-bold text-ink-900">Cara menerima barang</p>
              <FulfillmentChoice value={fulfillment} onChange={setFulfillment} />
            </div>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm font-bold text-ink-900">Jumlah</p>
              <Stepper value={qty} max={available} disabled={isPending} onChange={setQuantity} />
            </div>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm text-ink-500">Subtotal</p>
              <p className="text-base font-bold text-ink-900">{formatRupiah(product.price * qty)}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 border-t border-ink-200 px-4 pt-2.5 pb-[18px]">
            <MButton
              size="lg"
              block
              loading={isPending}
              disabled={isSessionLoading}
              className={cn(isPending && "bg-brand-700")}
              onClick={() => submit(intent)}
            >
              {isPending ? "Menambahkan…" : intent === "buy" ? "Beli sekarang" : "Masukkan keranjang"}
            </MButton>
          </div>
        </BottomSheet>
      </SheetRoot>
    </>
  );
}
