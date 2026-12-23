import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/server/api/root";

type O = inferRouterOutputs<AppRouter>;
type Order = O["admin"]["orders"]["list"]["items"][number];
type Product = O["admin"]["products"]["list"]["items"][number];
type StockItem = O["admin"]["stock"]["list"]["items"][number];

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const orders: Order[] = [
  { id: "o1", code: "CJT-240318-01", recipientName: "Budi Santoso", phone: "081234567890", itemCount: 3, firstItem: "Bor tangan 13mm", lineCount: 2, paymentMethod: "transfer", fulfillment: "kirim", status: "menunggu_konfirmasi", total: 1_250_000, createdAt: ago(12) },
  { id: "o2", code: "CJT-240318-02", recipientName: "Siti Aminah", phone: "082111222333", itemCount: 1, firstItem: "Obeng set presisi", lineCount: 1, paymentMethod: "transfer", fulfillment: "ambil", status: "dibayar", total: 85_000, createdAt: ago(55) },
  { id: "o3", code: "CJT-240317-07", recipientName: "Rudi Hartono", phone: "081377788899", itemCount: 2, firstItem: "Gerinda tangan 4 inci", lineCount: 1, paymentMethod: "tunai", fulfillment: "ambil", status: "diproses", total: 640_000, createdAt: ago(300) },
  { id: "o4", code: "CJT-240317-04", recipientName: "Dewi Lestari", phone: "085212345678", itemCount: 5, firstItem: "Tang kombinasi", lineCount: 3, paymentMethod: "transfer", fulfillment: "kirim", status: "selesai", total: 410_000, createdAt: ago(1500) },
  { id: "o5", code: "CJT-240316-09", recipientName: "Agus Setiawan", phone: "087788990011", itemCount: 1, firstItem: "Kompresor mini", lineCount: 1, paymentMethod: "transfer", fulfillment: "kirim", status: "dibatalkan", total: 2_100_000, createdAt: ago(2900) },
];

const products: Product[] = [
  { id: "p1", name: "Bor tangan 13mm", slug: "bor-tangan-13mm", sku: "BR-013", thumbnailUrl: null, price: 650_000, condition: "baru", isActive: true, stockPhysical: 12, stockLocked: 1, available: 11, categoryName: "Bor" },
  { id: "p2", name: "Gerinda tangan 4 inci", slug: "gerinda-4-inci", sku: "GR-004", thumbnailUrl: null, price: 320_000, condition: "baru", isActive: true, stockPhysical: 2, stockLocked: 0, available: 2, categoryName: "Gerinda" },
  { id: "p3", name: "Kompresor mini bekas", slug: "kompresor-mini-bekas", sku: "KP-001", thumbnailUrl: null, price: 1_400_000, condition: "bekas", isActive: true, stockPhysical: 1, stockLocked: 1, available: 0, categoryName: "Kompresor" },
  { id: "p4", name: "Obeng set presisi", slug: "obeng-set-presisi", sku: "OB-021", thumbnailUrl: null, price: 85_000, condition: "baru", isActive: false, stockPhysical: 40, stockLocked: 0, available: 40, categoryName: "Perkakas tangan" },
];

const stock: StockItem[] = products.map((p, i) => ({
  id: p.id,
  name: p.name,
  condition: p.condition,
  isActive: p.isActive,
  categoryName: p.categoryName,
  stockPhysical: p.stockPhysical,
  stockLocked: p.stockLocked,
  available: p.available,
  thumbnailUrl: null,
  lastChange: i === 3 ? null : ago(90 * (i + 1)),
}));

const lowStock = products
  .filter((p) => p.available <= 2)
  .map((p) => ({ id: p.id, name: p.name, image: null, condition: p.condition, available: p.available }));

const day = (n: number) => new Date(Date.now() - n * 86_400_000);
const dayKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

const salesRows = [820_000, 1_450_000, 610_000, 2_300_000, 1_120_000, 1_900_000, 1_735_000].map((total, i) => ({
  period: dayKey(day(6 - i)),
  total,
  transactions: 2 + (i % 4),
}));

const reviewItems: O["admin"]["reviews"]["list"]["items"] = [
  { id: "r1", productId: "p1", productName: "Bor tangan 13mm", authorName: "Budi Santoso", rating: 5, comment: "Tenaga kuat, barang sesuai deskripsi. Pengiriman cepat.", status: "tampil", ownerReply: "Terima kasih, Pak Budi!", repliedAt: ago(200), moderatedAt: null, createdAt: ago(900), photos: [] },
  { id: "r2", productId: "p2", productName: "Gerinda tangan 4 inci", authorName: "Siti Aminah", rating: 3, comment: "Bagus, tapi kabelnya agak pendek.", status: "tampil", ownerReply: null, repliedAt: null, moderatedAt: null, createdAt: ago(2400), photos: [] },
  { id: "r3", productId: "p3", productName: "Kompresor mini bekas", authorName: "Agus Setiawan", rating: 1, comment: "Pesan kasar yang disembunyikan admin.", status: "tersembunyi", ownerReply: null, repliedAt: null, moderatedAt: ago(1000), createdAt: ago(3000), photos: [] },
];

const categories: O["admin"]["categories"]["list"] = [
  { id: "c1", name: "Bor", slug: "bor", icon: null, updatedAt: ago(9000), productCount: 12 },
  { id: "c2", name: "Gerinda", slug: "gerinda", icon: null, updatedAt: ago(9000), productCount: 8 },
  { id: "c3", name: "Perkakas tangan", slug: "perkakas-tangan", icon: null, updatedAt: ago(9000), productCount: 31 },
  { id: "c4", name: "Kompresor", slug: "kompresor", icon: null, updatedAt: ago(9000), productCount: 3 },
];

const settings: O["settings"]["get"] = {
  id: 1,
  bankAccounts: [
    { bank: "BCA", number: "524 021 7890", holder: "CV Cadas Jaya Teknik", primary: true },
    { bank: "Mandiri", number: "131 000 456 789", holder: "CV Cadas Jaya Teknik" },
  ],
  address: "Jl. Raya Cadas No. 12, Tangerang",
  phone: "081234567890",
  email: "halo@cadasjaya.test",
  paymentWindowHours: 24,
  openingHours: "Senin–Sabtu, 08.00–17.00",
  updatedAt: ago(20000),
};

const cart: O["cart"]["list"] = {
  items: products.slice(0, 2).map((p, i) => ({
    id: `ci${i}`, productId: p.id, name: p.name, slug: p.slug, price: p.price, condition: p.condition,
    isActive: p.isActive, available: p.available, quantity: i + 1, image: null, purchasable: true,
  })),
  subtotal: products[0].price + products[1].price * 2,
  canCheckout: true,
};

const customerOrders: O["orders"]["list"] = orders.slice(0, 4).map((o, i) => ({
  id: o.id,
  code: o.code,
  userId: "u1",
  recipientName: "Budi Santoso",
  phone: "081234567890",
  fulfillment: o.fulfillment,
  address: o.fulfillment === "kirim" ? "Jl. Melati No. 5, Tangerang" : null,
  paymentMethod: o.paymentMethod,
  status: (["menunggu_pembayaran", "dibayar", "diproses", "selesai"] as const)[i],
  total: o.total,
  expiresAt: i === 0 ? new Date(Date.now() + 20 * 3_600_000) : null,
  createdAt: o.createdAt,
  updatedAt: o.createdAt,
  needsReview: i === 3,
  items: [
    { id: `oi${i}`, productId: products[i % products.length].id, quantity: o.itemCount, orderId: o.id, productName: o.firstItem ?? "Produk", unitPrice: Math.round(o.total / Math.max(o.itemCount, 1)), image: null, slug: products[i % products.length].slug, condition: products[i % products.length].condition, review: null },
  ],
}));

export function mockResolve(path: string, input: unknown): unknown {
  const status = (input as { status?: Order["status"] } | undefined)?.status;
  switch (path) {
    case "admin.finance.dashboard":
      return {
        awaitingPayment: 2,
        awaitingConfirmation: 1,
        inProcess: 1,
        lowStock,
        latestSales: orders.slice(1, 4).map((o) => ({
          code: o.code, recipientName: o.recipientName, total: o.total, status: o.status, paymentMethod: o.paymentMethod, createdAt: o.createdAt,
        })),
        newToday: 5,
        newYesterday: 3,
        salesToday: { total: 1_735_000, transactions: 4 },
      } satisfies O["admin"]["finance"]["dashboard"];
    case "admin.finance.sales":
      return { rows: salesRows, total: salesRows.reduce((s, r) => s + r.total, 0), transactions: 21 } satisfies O["admin"]["finance"]["sales"];
    case "admin.orders.list": {
      const items = status ? orders.filter((o) => o.status === status) : orders;
      return { items, total: items.length, page: 1, pageCount: 1 } satisfies O["admin"]["orders"]["list"];
    }
    case "admin.products.list": {
      const f = (input ?? {}) as { isActive?: boolean; lowStock?: boolean; condition?: Product["condition"]; q?: string; pageSize?: number };
      const matched = products.filter(
        (p) =>
          (f.isActive === undefined || p.isActive === f.isActive) &&
          (!f.lowStock || p.available <= 2) &&
          (!f.condition || p.condition === f.condition) &&
          (!f.q || p.name.toLowerCase().includes(f.q.toLowerCase())),
      );
      return {
        items: matched.slice(0, f.pageSize ?? matched.length),
        total: matched.length,
        page: 1,
        pageCount: 1,
      } satisfies O["admin"]["products"]["list"];
    }
    case "admin.stock.list": {
      const low = (input as { lowStockOnly?: boolean } | undefined)?.lowStockOnly;
      const items = low ? stock.filter((s) => s.available <= 2) : stock;
      return { items, total: items.length, page: 1, pageCount: 1 } satisfies O["admin"]["stock"]["list"];
    }
    case "admin.stock.logs":
      return [
        { id: "l1", change: -1, reason: "terjual", note: null, orderId: null, actorName: null, createdAt: ago(40) },
        { id: "l3", change: 3, reason: "penyesuaian", note: "Hitung ulang gudang", orderId: null, actorName: "Admin", createdAt: ago(900) },
      ] satisfies O["admin"]["stock"]["logs"];
    case "admin.stock.recentLogs":
      return {
        total: 2,
        page: 1,
        pageCount: 1,
        items: [
          { id: "l1", productName: "Bor tangan 13mm", change: -1, reason: "terjual", note: null, actorName: null, createdAt: ago(40) },
          { id: "l2", productName: "Gerinda tangan 4 inci", change: 10, reason: "penyesuaian", note: "Stok masuk dari supplier", actorName: "Admin", createdAt: ago(600) },
        ],
      } satisfies O["admin"]["stock"]["recentLogs"];
    case "admin.reviews.unrepliedCount":
      return 2;
    case "admin.finance.breakdown":
      return {
        byCategory: [
          { id: "c1", name: "Bor", revenue: 4_200_000, units: 9 },
          { id: "c3", name: "Perkakas tangan", revenue: 2_150_000, units: 31 },
          { id: "c2", name: "Gerinda", revenue: 1_280_000, units: 4 },
        ],
        byProduct: [
          { id: "p1", name: "Bor tangan 13mm", revenue: 4_200_000, units: 9 },
          { id: "p4", name: "Obeng set presisi", revenue: 2_040_000, units: 24 },
          { id: "p2", name: "Gerinda tangan 4 inci", revenue: 1_280_000, units: 4 },
        ],
        sold: { units: 44, products: 3 },
      } satisfies O["admin"]["finance"]["breakdown"];
    case "admin.reviews.list":
      return {
        productOptions: products.map((p) => ({ id: p.id, name: p.name })),
        page: 1,
        pageCount: 1,
        ratingAvg: 4.1,
        reviewCount: 2,
        items: reviewItems,
        counts: { semua: 3, belum_dibalas: 1, tampil: 2, tersembunyi: 1 },
      } satisfies O["admin"]["reviews"]["list"];
    case "admin.categories.list":
      return categories;
    case "settings.get":
      return settings;
    case "cart.list":
      return cart;
    case "orders.list":
      return customerOrders;
    default:
      return null;
  }
}
