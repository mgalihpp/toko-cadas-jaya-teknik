import { PrintPageStyle } from "@/components/shared";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BankAccount } from "@/server/db/schema/settings";
import {
  formatInvoiceDate,
  formatInvoiceDateTime,
  invoiceNumber,
  invoicePayment,
  type InvoiceOrder,
  type InvoicePayment,
} from "../invoice";

export type InvoiceStore = {
  address: string;
  phone: string;
  email: string;
  bankAccounts: BankAccount[];
};

const STATUS: Record<InvoicePayment["state"], { label: string; tone: string }> = {
  belum_dibayar: { label: "Belum dibayar", tone: "border-warning-border bg-warning-soft text-warning" },
  menunggu_konfirmasi: { label: "Menunggu konfirmasi", tone: "border-warning-border bg-warning-soft text-warning" },
  lunas: { label: "Lunas", tone: "border-success-border bg-success-soft text-success" },
  dibatalkan: { label: "Dibatalkan", tone: "border-error-border bg-error-soft text-error" },
};

const label = "text-xs font-bold text-ink-500";

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="w-[110px] shrink-0 text-ink-500">{name}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words">{children}</dd>
    </div>
  );
}

function PaymentNote({ order, payment, accounts }: { order: InvoiceOrder; payment: InvoicePayment; accounts: BankAccount[] }) {
  const method = order.paymentMethod === "transfer" ? "transfer bank" : "tunai";
  if (payment.state === "lunas") {
    return (
      <p>
        Pembayaran {method} sebesar {formatRupiah(order.total)} sudah diterima
        {payment.paidAt ? ` pada ${formatInvoiceDateTime(payment.paidAt)}` : ""}.
      </p>
    );
  }
  if (payment.state === "dibatalkan") return <p>Pesanan ini dibatalkan. Tidak ada yang perlu dibayar.</p>;
  if (payment.state === "menunggu_konfirmasi") return <p>Bukti transfer sudah dikirim dan sedang dicek toko.</p>;
  if (order.paymentMethod === "tunai") {
    return <p>Bayar tunai {order.fulfillment === "ambil" ? "saat ambil di toko" : "saat barang diterima"}.</p>;
  }
  if (accounts.length === 0) return <p>Hubungi toko untuk nomor rekening tujuan.</p>;
  return (
    <>
      <p>Transfer ke rekening berikut, lalu unggah buktinya di halaman pesanan.</p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {accounts.map((a) => (
          <li key={`${a.bank}-${a.number}`}>
            <span className="font-bold">
              {a.bank} {a.number}
            </span>{" "}
            a.n. {a.holder}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Lembar invoice. Tata letak mengikuti lebar lembarnya sendiri, bukan lebar layar, karena
 * halaman HP dibatasi 430px sedangkan hasil cetaknya selalu selebar kertas A4.
 */
export function InvoiceDocument({ order, store }: { order: InvoiceOrder; store: InvoiceStore }) {
  const payment = invoicePayment(order);
  const status = STATUS[payment.state];
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const accounts = [...store.bankAccounts].sort((a, b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)));
  const contact = [store.phone, store.email].filter(Boolean).join(" · ");
  const numeric = "hidden py-3 pl-3 text-right tabular-nums @xl:table-cell";

  return (
    <article
      aria-label={`Invoice ${invoiceNumber(order.code)}`}
      className="@container w-full bg-white text-[13px] leading-[1.45] text-ink-900 [print-color-adjust:exact]"
    >
      <PrintPageStyle />
      <div className="flex flex-col gap-5 p-4 @xl:gap-7 @xl:p-10 print:p-0!">
        <div className="flex flex-col gap-4 border-b-2 border-brand-700 pb-5 @xl:flex-row @xl:items-start @xl:justify-between @xl:gap-8">
          <div className="flex min-w-0 gap-3 @xl:max-w-[340px]">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-brand-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" className="size-10" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-bold">Cadas Jaya Teknik</p>
              {store.address ? <p className="text-xs text-ink-500">{store.address}</p> : null}
              {contact ? <p className="text-xs break-words text-ink-500">{contact}</p> : null}
            </div>
          </div>
          <div className="flex items-end justify-between gap-3 @xl:flex-col @xl:text-right">
            <div className="min-w-0">
              <h2 className="text-2xl leading-tight font-bold text-brand-700 @xl:text-[28px]">Invoice</h2>
              <p className="font-medium break-all">{invoiceNumber(order.code)}</p>
            </div>
            <span className={cn("shrink-0 rounded-md border px-2.5 py-1 text-xs font-bold", status.tone)}>{status.label}</span>
          </div>
        </div>

        <div className="grid gap-5 @xl:grid-cols-2 @xl:gap-8">
          <section>
            <h3 className={label}>Ditagihkan kepada</h3>
            <p className="mt-1 text-[15px] font-bold break-words">{order.recipientName}</p>
            <p>{order.phone}</p>
            {order.fulfillment === "kirim" && order.address ? (
              <p className="break-words whitespace-pre-line">{order.address}</p>
            ) : null}
          </section>
          <section>
            <h3 className={label}>Rincian pesanan</h3>
            <dl className="mt-1 flex flex-col gap-1">
              <Fact name="Tanggal">{formatInvoiceDate(order.createdAt)}</Fact>
              <Fact name="Kode pesanan">{order.code}</Fact>
              {payment.state === "belum_dibayar" && payment.dueAt ? (
                <Fact name="Jatuh tempo">{formatInvoiceDateTime(payment.dueAt)}</Fact>
              ) : null}
              <Fact name="Pembayaran">{order.paymentMethod === "transfer" ? "Transfer bank" : "Tunai"}</Fact>
              <Fact name="Pengambilan">{order.fulfillment === "ambil" ? "Ambil di toko" : "Dikirim"}</Fact>
            </dl>
          </section>
        </div>

        <table className="w-full border-collapse">
          <thead>
            <tr className="border-y border-ink-300 text-xs text-ink-500">
              <th scope="col" className="py-2 text-left font-bold">
                Produk
              </th>
              <th scope="col" className={cn(numeric, "py-2 font-bold")}>
                Harga satuan
              </th>
              <th scope="col" className={cn(numeric, "py-2 font-bold")}>
                Jumlah
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-bold">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="break-inside-avoid border-b border-ink-200 align-top">
                <td className="py-3">
                  <p className="font-medium break-words">{item.productName}</p>
                  <p className="text-xs text-ink-500 @xl:hidden">
                    {formatRupiah(item.unitPrice)} x {item.quantity}
                  </p>
                </td>
                <td className={numeric}>{formatRupiah(item.unitPrice)}</td>
                <td className={numeric}>{item.quantity}</td>
                <td className="py-3 pl-3 text-right font-medium tabular-nums">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex break-inside-avoid flex-col gap-5 @xl:flex-row-reverse @xl:items-start @xl:justify-between @xl:gap-8">
          <dl className="flex flex-col gap-2 @xl:w-[290px] @xl:shrink-0">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Subtotal ({units} barang)</dt>
              <dd className="tabular-nums">{formatRupiah(subtotal)}</dd>
            </div>
            {order.fulfillment === "kirim" ? (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Ongkir</dt>
                <dd>Dikonfirmasi toko</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-3 border-t border-ink-300 pt-2">
              <dt className="text-[15px] font-bold">Total</dt>
              <dd className="text-xl font-bold text-brand-700 tabular-nums">{formatRupiah(order.total)}</dd>
            </div>
            {order.fulfillment === "kirim" ? (
              <p className="text-xs text-ink-500">Total belum termasuk ongkir.</p>
            ) : null}
          </dl>
          <section className="min-w-0 @xl:max-w-[340px]">
            <h3 className={label}>Pembayaran</h3>
            <div className="mt-1">
              <PaymentNote order={order} payment={payment} accounts={accounts} />
            </div>
          </section>
        </div>

        <p className="border-t border-ink-200 pt-4 text-xs text-ink-500">
          Invoice ini dibuat otomatis oleh sistem Cadas Jaya Teknik.
          {store.phone ? ` Ada pertanyaan? Hubungi ${store.phone}.` : ""}
        </p>
      </div>
    </article>
  );
}
