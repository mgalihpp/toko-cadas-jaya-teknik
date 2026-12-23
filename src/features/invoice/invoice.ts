import type { ORDER_STATUSES } from "@/server/db/schema/shared";

type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Bagian pesanan yang dipakai invoice. Cocok untuk data pesanan pelanggan maupun admin. */
export type InvoiceOrder = {
  code: string;
  createdAt: Date;
  recipientName: string;
  phone: string;
  fulfillment: "kirim" | "ambil";
  address: string | null;
  paymentMethod: "tunai" | "transfer";
  status: OrderStatus;
  total: number;
  expiresAt: Date | null;
  items: { id: string; productName: string; unitPrice: number; quantity: number }[];
  payments: { status: "menunggu" | "diterima" | "ditolak"; confirmedAt: Date | null }[];
  statusLogs: { toStatus: OrderStatus; createdAt: Date }[];
};

export type InvoicePayment =
  | { state: "belum_dibayar"; dueAt: Date | null }
  | { state: "menunggu_konfirmasi" }
  | { state: "lunas"; paidAt: Date | null }
  | { state: "dibatalkan" };

/** Kode pesanan sudah unik, jadi nomor invoice cukup diturunkan darinya tanpa kolom baru. */
export function invoiceNumber(orderCode: string) {
  return `INV-${orderCode.replace(/^CJT-/, "")}`;
}

export function invoicePayment(order: InvoiceOrder): InvoicePayment {
  switch (order.status) {
    case "menunggu_pembayaran":
      return { state: "belum_dibayar", dueAt: order.expiresAt };
    case "menunggu_konfirmasi":
      return { state: "menunggu_konfirmasi" };
    case "dibayar":
    case "diproses":
    case "selesai": {
      const confirmed = order.payments.find((p) => p.status === "diterima")?.confirmedAt;
      const logged = order.statusLogs.find((l) => l.toStatus === "dibayar")?.createdAt;
      return { state: "lunas", paidAt: confirmed ?? logged ?? null };
    }
    case "dibatalkan":
      return { state: "dibatalkan" };
  }
}

// Zona waktu dikunci ke jam toko supaya tanggal invoice sama di perangkat mana pun.
const date = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatInvoiceDate(value: Date) {
  return date.format(value);
}

export function formatInvoiceDateTime(value: Date) {
  return `${date.format(value)}, ${time.format(value)} WIB`;
}
