import assert from "node:assert/strict";
import { eq, inArray, like } from "drizzle-orm";
import { appRouter } from "@/server/api/root";
import { createCallerFactory } from "@/server/api/trpc";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { categories, orders, products, stockLogs, users } from "@/server/db/schema";

const createCaller = createCallerFactory(appRouter);
const TAG = `verify-ulasan-${Date.now()}`;

function callerFor(user: { id: string; role: "customer" | "admin" } | null) {
  const session = user ? { user, session: { id: "s" } } : null;
  return createCaller({ db, headers: new Headers(), session: session as never });
}

async function makeUser(name: string, role: "customer" | "admin") {
  const local = name.toLowerCase().replace(/\s+/g, "-");
  const res = await auth.api.signUpEmail({
    body: { email: `${TAG}-${local}@example.test`, password: "password-verify-123", name },
  });
  if (role === "admin") await db.update(users).set({ role }).where(eq(users.id, res.user.id));
  return { id: res.user.id, role };
}

async function main() {
  const admin = await makeUser("Admin Uji", "admin");
  const a = await makeUser("Budi Santoso", "customer");
  const b = await makeUser("Rina Wulandari", "customer");
  const adminApi = callerFor(admin);
  const apiA = callerFor(a);
  const apiB = callerFor(b);
  const visitor = callerFor(null);

  const category = await adminApi.admin.categories.create({ name: `Kategori ${TAG}` });
  const product = await adminApi.admin.products.create({
    name: `Bor ${TAG}`,
    price: 100000,
    condition: "baru",
    categoryId: category.id,
    stock: 5,
  });

  try {
    await apiA.cart.add({ productId: product.id, quantity: 1 });
    const { code } = await apiA.orders.checkout({
      recipientName: "Budi Santoso",
      phone: "081234567890",
      fulfillment: "ambil",
      paymentMethod: "tunai",
    });
    const itemId = (await apiA.orders.byCode({ code })).items[0].id;
    const photos = [
      { url: `https://verify.ufs.sh/f/${TAG}-1`, fileKey: `${TAG}-1` },
      { url: `https://verify.ufs.sh/f/${TAG}-2`, fileKey: `${TAG}-2` },
    ];
    const input = { orderItemId: itemId, rating: 5, comment: "  Mantap  ", photos };

    await assert.rejects(apiA.reviews.create(input), (e: { code: string }) => e.code === "FORBIDDEN");
    console.log("ok  pesanan belum selesai ditolak FORBIDDEN");

    await adminApi.admin.orders.recordCash({ code });
    await adminApi.admin.orders.advance({ code, to: "selesai" });

    await assert.rejects(apiB.reviews.create(input), (e: { code: string; message: string }) =>
      e.code === "FORBIDDEN" && /milikmu/.test(e.message)
    );
    console.log("ok  pesanan milik orang lain ditolak FORBIDDEN");

    const [first, second] = await Promise.allSettled([apiA.reviews.create(input), apiA.reviews.create(input)]);
    const results = [first, second];
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1, "tepat satu ulasan tersimpan");
    const loser = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    assert.equal(loser.reason.code, "CONFLICT");
    assert.match(loser.reason.message, new RegExp(`pada pesanan ${code} sudah kamu ulas`));
    console.log("ok  dua kirim bersamaan: satu tersimpan, satu CONFLICT");

    await assert.rejects(apiA.reviews.create(input), (e: { code: string }) => e.code === "CONFLICT");
    console.log("ok  ulasan ulang ditolak CONFLICT");

    const detail = await apiA.orders.byCode({ code });
    assert.equal(detail.items[0].review?.rating, 5);
    const list = await apiA.orders.list();
    assert.equal(list.find((o) => o.code === code)?.needsReview, false);
    console.log("ok  pesanan membawa ringkasan ulasan per item");

    const [{ slug }] = await db.select({ slug: products.slug }).from(products).where(eq(products.id, product.id));
    let page = await visitor.catalog.productBySlug({ slug });
    assert.equal(page.reviewCount, 1);
    assert.equal(page.ratingAvg, 5);
    const publicList = await visitor.reviews.listByProduct({ productId: product.id, limit: 2 });
    assert.equal(publicList.items[0].authorName, "b***o");
    assert.equal(publicList.items[0].comment, "Mantap");
    assert.equal("userId" in publicList.items[0], false);
    console.log("ok  produk publik: rata-rata, jumlah, nama disamarkan");
    assert.deepEqual(publicList.items[0].photos.map((p) => p.url), photos.map((p) => p.url));
    console.log("ok  foto ulasan tampil berurutan di daftar publik");

    const adminList = await adminApi.admin.reviews.list({ productId: product.id });
    const reviewId = adminList.items[0].id;
    assert.equal(adminList.items[0].authorName, "Budi Santoso");
    assert.equal(adminList.items[0].photos.length, 2);
    assert.deepEqual(adminList.counts, { semua: 1, tampil: 1, tersembunyi: 0, belum_dibalas: 1 });
    const unrepliedBefore = await adminApi.admin.reviews.unrepliedCount();

    await adminApi.admin.reviews.reply({ id: reviewId, reply: "Terima kasih" });
    await adminApi.admin.reviews.reply({ id: reviewId, reply: "Terima kasih, Pak Budi" });
    const replied = await visitor.reviews.listByProduct({ productId: product.id });
    assert.equal(replied.items[0].ownerReply, "Terima kasih, Pak Budi");
    assert.equal(await adminApi.admin.reviews.unrepliedCount(), unrepliedBefore - 1);
    console.log("ok  balasan toko bisa diubah dan badge belum dibalas berkurang");

    await adminApi.admin.reviews.setStatus({ id: reviewId, status: "tersembunyi" });
    page = await visitor.catalog.productBySlug({ slug });
    assert.equal(page.reviewCount, 0);
    assert.equal(page.ratingAvg, null);
    assert.equal((await visitor.reviews.listByProduct({ productId: product.id })).items.length, 0);
    const hidden = await adminApi.admin.reviews.list({ productId: product.id, filter: "tersembunyi" });
    assert.equal(hidden.items.length, 1);
    assert.ok(hidden.items[0].moderatedAt);
    await adminApi.admin.reviews.setStatus({ id: reviewId, status: "tampil" });
    assert.equal((await visitor.catalog.productBySlug({ slug })).reviewCount, 1);
    console.log("ok  sembunyikan dan tampilkan mengubah rating publik");

    await assert.rejects(apiA.admin.reviews.list({}), /Akses ditolak/);
    console.log("ok  customer tidak bisa membuka moderasi");
  } finally {
    await cleanup([admin.id, a.id, b.id], product.id, category.id);
  }
  console.log("selesai: semua skenario ulasan lulus");
}

async function cleanup(userIds: string[], productId: string, categoryId: string) {
  await db.delete(orders).where(inArray(orders.userId, userIds));
  await db.delete(stockLogs).where(eq(stockLogs.productId, productId));
  await db.delete(products).where(eq(products.id, productId));
  await db.delete(categories).where(eq(categories.id, categoryId));
  await db.delete(users).where(like(users.email, `${TAG}-%`));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
