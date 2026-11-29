import { and, asc, eq, inArray } from "drizzle-orm";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { orderItems, orders, payments, products, reviews, users } from "@/server/db/schema";
import {
  generateOrderCode,
  getOrderForUpdate,
  lockStockForItems,
  logStatus,
  markPaidInTx,
} from "@/server/services/orders";

const CUSTOMER_EMAIL = "pelanggan@cadasjaya.test";
const CUSTOMER_PASSWORD = "pelanggan123";
const DAY = 24 * 60 * 60 * 1000;

type Product = typeof products.$inferSelect;
type User = typeof users.$inferSelect;

type Spec = {
  recipientName: string;
  phone: string;
  fulfillment: "kirim" | "ambil";
  address: string | null;
  paymentMethod: "tunai" | "transfer";
  lines: { name: string; quantity: number }[];
  finalStatus: "menunggu_pembayaran" | "menunggu_konfirmasi" | "dibayar" | "selesai";
};

const SPECS: Spec[] = [
  {
    recipientName: "Budi Santoso",
    phone: "081234567801",
    fulfillment: "kirim",
    address: "Jl. Cadas Pangeran No. 12, Sumedang",
    paymentMethod: "transfer",
    lines: [{ name: "Bor Listrik 13mm", quantity: 2 }],
    finalStatus: "menunggu_konfirmasi",
  },
  {
    recipientName: "Siti Aminah",
    phone: "081234567802",
    fulfillment: "ambil",
    address: null,
    paymentMethod: "tunai",
    lines: [
      { name: "Gerinda Tangan 4 Inci", quantity: 1 },
      { name: "Mesin Sirkel 7 Inci", quantity: 1 },
    ],
    finalStatus: "menunggu_pembayaran",
  },
  {
    recipientName: "Agus Wijaya",
    phone: "081234567803",
    fulfillment: "kirim",
    address: "Jl. Raya Bandung-Garut KM 5, Cileunyi",
    paymentMethod: "transfer",
    lines: [{ name: "Trafo Las 450 Ampere", quantity: 1 }],
    finalStatus: "dibayar",
  },
  {
    recipientName: "Pelanggan Contoh",
    phone: "081234567804",
    fulfillment: "ambil",
    address: null,
    paymentMethod: "tunai",
    lines: [
      { name: "Bor Listrik 13mm", quantity: 1 },
      { name: "Mesin Sirkel 7 Inci", quantity: 1 },
    ],
    finalStatus: "selesai",
  },
];

type ReviewerSpec = {
  email: string;
  name: string;
  product: string;
  rating: number;
  comment: string;
  daysAgo: number;
  reply?: string;
  hidden?: boolean;
};

const REVIEWERS: ReviewerSpec[] = [
  {
    email: "budi.ulasan@cadasjaya.test",
    name: "Budi Santoso",
    product: "Bor Listrik 13mm",
    rating: 5,
    comment: "Bor kuat dipakai di beton ringan, variable speed enak diatur. Barang sama persis dengan foto.",
    daysAgo: 1,
    reply: "Terima kasih, Pak Budi. Kalau butuh mata bor tambahan, tanya saja ke toko ya.",
  },
  {
    email: "dedi.ulasan@cadasjaya.test",
    name: "Dedi Kurnia",
    product: "Kompresor Angin 1 HP",
    rating: 1,
    comment: "Kompresor bocor di sambungan selang setelah dua hari dipakai.",
    daysAgo: 2,
  },
  {
    email: "rina.ulasan@cadasjaya.test",
    name: "Rina Wulandari",
    product: "Bor Listrik 13mm",
    rating: 4,
    comment: "Barang bagus dan bertenaga. Kabelnya agak pendek, tapi ambil di toko cepat.",
    daysAgo: 8,
  },
  {
    email: "akun0291.ulasan@cadasjaya.test",
    name: "Akun 0291",
    product: "Gerinda Tangan 4 Inci",
    rating: 1,
    comment: "Hubungi nomor 08xx untuk harga lebih murah, jangan beli di sini!!!",
    daysAgo: 9,
    hidden: true,
  },
];

async function ensureUser(email: string, name: string, password: string) {
  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) return existing;
  await auth.api.signUpEmail({ body: { email, password, name } });
  const [created] = await db.select().from(users).where(eq(users.email, email));
  return created;
}

async function productsByName(names: string[]) {
  const found = await db.select().from(products).where(inArray(products.name, names));
  const byName = new Map(found.map((p) => [p.name, p]));
  const missing = names.filter((n) => !byName.has(n));
  if (missing.length > 0) {
    throw new Error(`Produk belum ada: ${missing.join(", ")}. Jalankan db:seed:mock dulu`);
  }
  return byName;
}

async function createOrder(spec: Spec, customer: User, owner: User | undefined, byName: Map<string, Product>) {
  return db.transaction(async (tx) => {
    const lines = spec.lines.map((l) => {
      const p = byName.get(l.name)!;
      return { productId: p.id, productName: p.name, unitPrice: p.price, quantity: l.quantity };
    });
    const total = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const [order] = await tx
      .insert(orders)
      .values({
        code: generateOrderCode(),
        userId: customer.id,
        recipientName: spec.recipientName,
        phone: spec.phone,
        fulfillment: spec.fulfillment,
        address: spec.address,
        paymentMethod: spec.paymentMethod,
        total,
        expiresAt: spec.paymentMethod === "transfer" ? new Date(Date.now() + DAY) : null,
      })
      .returning();
    await tx.insert(orderItems).values(lines.map((l) => ({ ...l, orderId: order.id })));
    await lockStockForItems(tx, lines, order.id, customer.id);
    await logStatus(tx, order.id, null, "menunggu_pembayaran", customer.id, "Pesanan dibuat");

    const paid = spec.finalStatus === "dibayar" || spec.finalStatus === "selesai";
    if (spec.paymentMethod === "transfer" && spec.finalStatus !== "menunggu_pembayaran") {
      await tx.insert(payments).values({
        orderId: order.id,
        method: "transfer",
        amount: total,
        proofUrl: `https://placehold.co/600x800/f5f5f4/78716c/png?text=Bukti+${order.code}`,
        status: paid ? "diterima" : "menunggu",
        confirmedBy: paid ? (owner?.id ?? null) : null,
        confirmedAt: paid ? new Date() : null,
      });
      await logStatus(tx, order.id, "menunggu_pembayaran", "menunggu_konfirmasi", customer.id, "Bukti pembayaran diunggah");
    }
    if (spec.paymentMethod === "tunai" && paid) {
      await tx.insert(payments).values({
        orderId: order.id,
        method: "tunai",
        amount: total,
        status: "diterima",
        confirmedBy: owner?.id ?? null,
        confirmedAt: new Date(),
      });
    }
    if (paid) {
      const fresh = await getOrderForUpdate(tx, order.code);
      await markPaidInTx(tx, fresh, owner?.id ?? null, "Pembayaran diterima");
    }
    if (spec.finalStatus === "selesai") {
      await logStatus(tx, order.id, "dibayar", "diproses", owner?.id ?? null);
      await logStatus(tx, order.id, "diproses", "selesai", owner?.id ?? null);
    }
    console.log(`${order.code}  ${spec.finalStatus}  ${spec.recipientName}`);
    return order;
  });
}

async function selesaiItems(userId: string) {
  return db
    .select({ id: orderItems.id, productId: orderItems.productId, productName: orderItems.productName })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(and(eq(orders.userId, userId), eq(orders.status, "selesai")))
    .orderBy(asc(orders.createdAt), asc(orderItems.id));
}

async function seedReviews(customer: User, owner: User | undefined) {
  const byName = await productsByName(REVIEWERS.map((r) => r.product));
  let added = 0;

  for (const spec of REVIEWERS) {
    const reviewer = await ensureUser(spec.email, spec.name, CUSTOMER_PASSWORD);
    let [item] = await selesaiItems(reviewer.id);
    if (!item) {
      await createOrder(
        {
          recipientName: spec.name,
          phone: "081234567899",
          fulfillment: "ambil",
          address: null,
          paymentMethod: "tunai",
          lines: [{ name: spec.product, quantity: 1 }],
          finalStatus: "selesai",
        },
        reviewer,
        owner,
        byName
      );
      [item] = await selesaiItems(reviewer.id);
    }
    const createdAt = new Date(Date.now() - spec.daysAgo * DAY);
    const rows = await db
      .insert(reviews)
      .values({
        orderItemId: item.id,
        productId: item.productId,
        userId: reviewer.id,
        rating: spec.rating,
        comment: spec.comment,
        status: spec.hidden ? "tersembunyi" : "tampil",
        ownerReply: spec.reply ?? null,
        repliedAt: spec.reply ? createdAt : null,
        moderatedBy: spec.hidden ? (owner?.id ?? null) : null,
        moderatedAt: spec.hidden ? new Date(createdAt.getTime() + DAY / 3) : null,
        createdAt,
      })
      .onConflictDoNothing({ target: reviews.orderItemId })
      .returning({ id: reviews.id });
    added += rows.length;
  }

  const own = await selesaiItems(customer.id);
  if (own.length >= 2) {
    const rows = await db
      .insert(reviews)
      .values({
        orderItemId: own[own.length - 1].id,
        productId: own[own.length - 1].productId,
        userId: customer.id,
        rating: 4,
        comment: "Barang sesuai deskripsi, pengambilan di toko cepat.",
      })
      .onConflictDoNothing({ target: reviews.orderItemId })
      .returning({ id: reviews.id });
    added += rows.length;
  }
  console.log(`Ulasan contoh ditambahkan: ${added}`);
}

async function main() {
  const customer = await ensureUser(CUSTOMER_EMAIL, "Pelanggan Contoh", CUSTOMER_PASSWORD);
  const [owner] = await db.select().from(users).where(eq(users.role, "admin")).limit(1);

  const already = await db.select().from(orders).where(eq(orders.userId, customer.id));
  if (already.length > 0) {
    console.log(`Pelanggan sudah punya ${already.length} pesanan, seed pesanan dilewati`);
  } else {
    const byName = await productsByName(SPECS.flatMap((s) => s.lines.map((l) => l.name)));
    for (const spec of SPECS) await createOrder(spec, customer, owner, byName);
  }

  await seedReviews(customer, owner);
  console.log(`Selesai. Login pelanggan: ${CUSTOMER_EMAIL} / ${CUSTOMER_PASSWORD}`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
