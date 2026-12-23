"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BanknoteIcon,
  LandmarkIcon,
  MapPinIcon,
  RefreshCwIcon,
  StoreIcon,
  TriangleAlertIcon,
  TruckIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { todayHours } from "@/features/admin-settings/hours";
import type { CartData } from "@/features/cart";
import { useCartSelection } from "@/features/cart/selection";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { useTRPC, useTRPCClient } from "@/trpc/client";
import { getPreferredFulfillment } from "../preference";
import {
  checkoutSchema,
  type CheckoutErrors,
  type CheckoutField,
  type CheckoutValues,
} from "../schemas";
import { checkoutCardClass, HoldNote, OrderLine, Section, Totals } from "./checkout-parts";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-900">
        {label}
      </label>
      {children}
      {error ? (
        <p data-form-error className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = (bad?: boolean) =>
  cn(
    "h-12 w-full rounded-[10px] bg-white px-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-500",
    bad
      ? "border-2 border-error"
      : "border-[1.5px] border-ink-200 focus:border-2 focus:border-brand-600",
  );

export function CheckoutForm({
  cart,
  defaults,
  onPlaced,
}: {
  cart: CartData;
  defaults: { recipientName: string; phone: string };
  onPlaced: (code: string) => void;
}) {
  const trpc = useTRPC();
  const client = useTRPCClient();
  const queryClient = useQueryClient();
  const router = useRouter();
  const settings = useQuery(trpc.settings.get.queryOptions());
  const selection = useCartSelection(cart.items.map((i) => i.id));
  const chosen = cart.items.filter((i) => selection.isSelected(i.id));

  const [values, setValues] = useState<CheckoutValues>({
    ...defaults,
    fulfillment: getPreferredFulfillment() ?? "ambil",
    address: "",
    paymentMethod: "transfer",
  });
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const scrollToError = useScrollToFormError();
  const [conflict, setConflict] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    if (chosen.length === 0) router.replace("/keranjang");
  }, [chosen.length, router]);

  const cartKey = trpc.cart.list.queryKey();
  const subtotal = chosen.reduce((s, i) => s + i.price * i.quantity, 0);
  const unavailable = chosen.filter((i) => !i.purchasable);
  const hasProblem = unavailable.length > 0 || conflict !== null;

  const checkout = useMutation(
    trpc.orders.checkout.mutationOptions({
      onSuccess: ({ code }) => {
        toast.success(`Pesanan ${code} dibuat`);
        onPlaced(code);
        router.replace(`/pesanan/${code}/berhasil`);
        queryClient.invalidateQueries({ queryKey: cartKey });
      },
      onError: (error) => {
        const fieldErrors = error.data?.zodError?.fieldErrors as
          | Partial<Record<CheckoutField, string[]>>
          | undefined;
        if (fieldErrors && Object.keys(fieldErrors).length > 0) {
          setErrors(
            Object.fromEntries(
              Object.entries(fieldErrors).map(([k, v]) => [k, v?.[0]]),
            ) as CheckoutErrors,
          );
          scrollToError();
          return;
        }
        queryClient.invalidateQueries({ queryKey: cartKey });
        if (error.data?.code === "CONFLICT") {
          setConflict(error.message.replace(/\.$/, ""));
          return;
        }
        toast.error(error.message);
      },
    }),
  );
  const busy = checkout.isPending || checkout.isSuccess;

  function update<K extends CheckoutField>(key: K, value: CheckoutValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function submit() {
    if (busy) return;
    const parsed = checkoutSchema.safeParse(values);
    if (!parsed.success) {
      const next: CheckoutErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as CheckoutField;
        next[key] ??= issue.message;
      }
      setErrors(next);
      scrollToError();
      return;
    }
    checkout.mutate({
      ...parsed.data,
      address: parsed.data.fulfillment === "kirim" ? parsed.data.address : undefined,
      cartItemIds: chosen.map((i) => i.id),
    });
  }

  async function updateCart() {
    setAdjusting(true);
    try {
      const fresh = await client.cart.list.query();
      for (const item of fresh.items) {
        if (item.purchasable) continue;
        if (item.isActive && item.available > 0) {
          await client.cart.setQuantity.mutate({ productId: item.productId, quantity: item.available });
        } else {
          await client.cart.remove.mutate({ productId: item.productId });
        }
      }
      await queryClient.invalidateQueries({ queryKey: cartKey });
      setConflict(null);
      toast.info("Keranjang diperbarui");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui keranjang");
    } finally {
      setAdjusting(false);
    }
  }

  const storeAddress = settings.isPending
    ? "Memuat alamat toko…"
    : settings.data?.address || "Alamat toko belum tersedia. Hubungi toko.";
  const hours = settings.data?.openingHours ? todayHours(settings.data.openingHours) : null;
  const storeLine = `${storeAddress}${hours?.open ? ` · Buka ${hours.from.replace(":", ".")} – ${hours.to.replace(":", ".")}` : ""}`;
  const shippingValue = values.fulfillment === "kirim" ? "Dikonfirmasi toko" : "Rp0";
  const pickup = values.fulfillment === "ambil";
  const transferHours =
    values.paymentMethod === "transfer" ? (settings.data?.paymentWindowHours ?? 24) : null;
  const paymentOptions = [
    {
      value: "transfer",
      label: "Transfer",
      desktopLabel: "Transfer bank",
      hint: "Unggah bukti bayar",
      desktopHint: "Unggah bukti setelah transfer",
      Icon: LandmarkIcon,
    },
    {
      value: "tunai",
      label: "Tunai",
      desktopLabel: "Tunai",
      hint: pickup ? "Bayar saat ambil" : "Bayar saat diterima",
      desktopHint: pickup ? "Bayar saat ambil di toko" : "Bayar saat diterima",
      Icon: BanknoteIcon,
    },
  ] as const;

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        noValidate
        className="flex flex-1 flex-col pb-[76px] lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-6 lg:pb-0 xl:grid-cols-[minmax(0,1fr)_422px]"
      >
        {hasProblem ? (
          <div role="alert" className="bg-white px-3 py-2.5 lg:col-span-2 lg:mb-[18px] lg:bg-transparent lg:p-0">
            <div className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3">
              <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-bold text-error">Stok tidak cukup</p>
                <p className="text-[13px] text-ink-900">
                  {conflict
                    ? `${conflict}. Perbarui keranjang dulu untuk lanjut.`
                    : "Ada produk yang habis. Perbarui keranjang dulu untuk lanjut."}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col lg:min-w-0 lg:gap-[18px]">
          <Section number={1} title="Cara menerima barang">
            <div className="flex rounded-[10px] bg-ink-50 p-[3px] lg:w-[368px] lg:p-1" role="tablist" aria-label="Cara pengambilan">
              {(
                [
                  ["kirim", "Kirim", TruckIcon],
                  ["ambil", "Ambil di toko", StoreIcon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={values.fulfillment === value}
                  onClick={() => update("fulfillment", value)}
                  className={cn(
                    "flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-bold lg:h-11 lg:gap-2",
                    values.fulfillment === value
                      ? "bg-white text-brand-700 shadow-[0_1px_4px_rgba(10,40,70,.15)]"
                      : "text-ink-500",
                  )}
                >
                  <Icon className="size-[18px]" strokeWidth={2} />
                  {label}
                </button>
              ))}
            </div>
            {values.fulfillment === "ambil" ? (
              <div className="flex items-center gap-2.5 lg:gap-3 lg:leading-[1.35]">
                <MapPinIcon className="size-5 shrink-0 text-brand-600 lg:size-[22px]" strokeWidth={1.8} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-bold text-ink-900">Cadas Jaya Teknik</p>
                  <p className="text-[13px] text-ink-500">{storeLine}</p>
                </div>
              </div>
            ) : (
              <Field id="address" label="Alamat pengiriman" error={errors.address}>
                <textarea
                  id="address"
                  rows={3}
                  value={values.address ?? ""}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="Alamat lengkap penerima"
                  className={cn(inputClass(Boolean(errors.address)), "h-auto py-3")}
                />
              </Field>
            )}
          </Section>

          <Section number={2} title="Data penerima">
            <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4">
              <Field id="recipientName" label="Nama penerima" error={errors.recipientName}>
                <input
                  id="recipientName"
                  autoComplete="name"
                  value={values.recipientName}
                  onChange={(e) => update("recipientName", e.target.value)}
                  className={inputClass(Boolean(errors.recipientName))}
                />
              </Field>
              <Field id="phone" label="Nomor telepon" error={errors.phone}>
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0812 3456 7890"
                  value={values.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  className={inputClass(Boolean(errors.phone))}
                />
              </Field>
            </div>
          </Section>

          <div className="lg:hidden">
            <Section title="Ringkasan pesanan">
              <ul className="flex flex-col">
                {chosen.map((item) => (
                  <OrderLine key={item.id} item={item} />
                ))}
              </ul>
            </Section>
          </div>

          <Section number={3} title="Metode pembayaran">
            <div className="flex gap-2 lg:gap-3" role="radiogroup" aria-label="Metode pembayaran">
              {paymentOptions.map(({ value, label, desktopLabel, hint, desktopHint, Icon }) => {
                const active = values.paymentMethod === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update("paymentMethod", value)}
                    className={cn(
                      "flex flex-1 flex-col gap-1 rounded-[10px] border-2 p-2.5 text-left lg:grid lg:grid-cols-[26px_minmax(0,1fr)] lg:gap-x-3 lg:gap-y-0.5 lg:p-3.5 lg:leading-[1.35]",
                      active ? "border-brand-600 bg-brand-50" : "border-ink-200 bg-white",
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-bold text-ink-900 lg:contents lg:text-[15px]">
                      <Icon
                        className={cn(
                          "size-[18px] text-brand-600 lg:row-span-2 lg:size-[26px] lg:self-center",
                          active ? "lg:text-brand-700" : "lg:text-ink-500",
                        )}
                        strokeWidth={2}
                      />
                      <span className="lg:hidden">{label}</span>
                      <span className="hidden lg:inline">{desktopLabel}</span>
                    </span>
                    <span className="text-[11px] text-ink-500 lg:hidden">{hint}</span>
                    <span className="hidden text-xs text-ink-500 lg:inline">{desktopHint}</span>
                  </button>
                );
              })}
            </div>
            <HoldNote transferHours={transferHours} className="hidden lg:flex" />
          </Section>
        </div>

        <aside
          aria-label="Ringkasan pesanan"
          className={cn("hidden flex-col bg-white lg:sticky lg:top-[104px] lg:flex", checkoutCardClass)}
        >
          <h2 className="text-lg leading-[1.35] font-bold text-ink-900">Ringkasan pesanan</h2>
          <ul className="flex flex-col gap-3.5">
            {chosen.map((item) => (
              <OrderLine key={item.id} item={item} />
            ))}
          </ul>
          <div className="h-px bg-ink-200" />
          <Totals subtotal={subtotal} shipping={shippingValue} />
          {hasProblem ? (
            <MButton block className="h-[54px]" loading={adjusting} onClick={updateCart}>
              {adjusting ? null : <RefreshCwIcon className="size-[18px]" />}
              Perbarui keranjang
            </MButton>
          ) : (
            <MButton block className="h-[54px]" loading={busy} onClick={submit}>
              Buat pesanan
            </MButton>
          )}
          <p className="text-center text-xs text-ink-500">Dengan membuat pesanan, kamu setuju pada syarat toko.</p>
        </aside>

        <section className="flex flex-col gap-2 bg-white p-3 lg:hidden">
          <Totals subtotal={subtotal} shipping={shippingValue} />
        </section>
        <div className="h-2 lg:hidden" />
        <div className="px-3 pb-3 lg:hidden">
          <HoldNote transferHours={transferHours} />
        </div>
      </form>

      <StickyBar className="lg:hidden">
        <div className="flex flex-1 flex-col">
          <span className="text-xs text-ink-500">Total pembayaran</span>
          <span className="text-[17px] leading-[1.3] font-bold text-brand-700">{formatRupiah(subtotal)}</span>
        </div>
        {hasProblem ? (
          <MButton size="lg" className="w-[190px]" loading={adjusting} onClick={updateCart}>
            <RefreshCwIcon className="size-[18px]" />
            Perbarui keranjang
          </MButton>
        ) : (
          <MButton size="lg" className="w-[170px]" loading={busy} onClick={submit}>
            Buat pesanan
          </MButton>
        )}
      </StickyBar>
    </>
  );
}
