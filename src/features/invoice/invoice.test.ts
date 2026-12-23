import assert from "node:assert/strict";
import { test } from "node:test";
import { formatInvoiceDateTime, invoiceNumber, invoicePayment, type InvoiceOrder } from "./invoice";

const order: InvoiceOrder = {
  code: "CJT-20261223-AB12CD",
  createdAt: new Date("2026-12-23T03:00:00Z"),
  recipientName: "Budi Santoso",
  phone: "081234567801",
  fulfillment: "ambil",
  address: null,
  paymentMethod: "transfer",
  status: "menunggu_pembayaran",
  total: 450000,
  expiresAt: new Date("2026-12-24T03:00:00Z"),
  items: [{ id: "1", productName: "Bor Listrik 13mm", unitPrice: 450000, quantity: 1 }],
  payments: [],
  statusLogs: [],
};

test("nomor invoice diturunkan dari kode pesanan", () => {
  assert.equal(invoiceNumber("CJT-20261223-AB12CD"), "INV-20261223-AB12CD");
});

test("pesanan yang belum dibayar membawa jatuh tempo", () => {
  assert.deepEqual(invoicePayment(order), { state: "belum_dibayar", dueAt: order.expiresAt });
});

test("bukti yang belum dicek toko tidak dianggap lunas", () => {
  const payments = [{ status: "menunggu" as const, confirmedAt: null }];
  assert.deepEqual(invoicePayment({ ...order, status: "menunggu_konfirmasi", payments }), {
    state: "menunggu_konfirmasi",
  });
});

test("tanggal lunas diambil dari pembayaran yang diterima, bukan yang ditolak", () => {
  const paidAt = new Date("2026-12-23T08:00:00Z");
  const payments = [
    { status: "ditolak" as const, confirmedAt: new Date("2026-12-23T05:00:00Z") },
    { status: "diterima" as const, confirmedAt: paidAt },
  ];
  for (const status of ["dibayar", "diproses", "selesai"] as const) {
    assert.deepEqual(invoicePayment({ ...order, status, payments }), { state: "lunas", paidAt });
  }
});

test("pesanan batal tidak menagih apa pun", () => {
  assert.deepEqual(invoicePayment({ ...order, status: "dibatalkan" }), { state: "dibatalkan" });
});

test("tanggal invoice memakai jam toko walau di UTC masih hari sebelumnya", () => {
  assert.equal(formatInvoiceDateTime(new Date("2026-12-22T18:30:00Z")), "23 Desember 2026, 01.30 WIB");
});
