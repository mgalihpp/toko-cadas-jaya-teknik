import { expect, test } from "@playwright/test";

// Prasyarat: database sudah di-seed (`bun db:seed:mock`) sehingga produk
// "Bor Listrik 13mm" (stok 12) tersedia.
const PRODUCT = "Bor Listrik 13mm";

test("pelanggan baru bisa daftar, beli produk, dan checkout sampai pesanan berhasil", async ({
  page,
}) => {
  const email = `e2e-${Date.now()}@example.test`;

  // 1. Daftar akun
  await page.goto("/daftar");
  await page.getByLabel("Nama lengkap").fill("Pelanggan E2E");
  await page.getByLabel("Nomor telepon").fill("081234567890");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").first().fill("Password-e2e-123");
  await page.getByRole("button", { name: /daftar|buat akun/i }).last().click();
  await expect(page).not.toHaveURL(/\/daftar/);

  // 2. Cari produk
  await page.goto("/produk?q=Bor+Listrik");
  const card = page.locator('a[href^="/produk/"]', { hasText: PRODUCT }).first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(/\/produk\/[^?]+/);

  // 3. Beli sekarang (bottom sheet) -> keranjang -> checkout
  await page.getByRole("button", { name: "Beli sekarang" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Beli sekarang" }).click();
  await expect(page).toHaveURL(/\/keranjang/);
  await page.getByRole("link", { name: /^Checkout/ }).or(page.getByRole("button", { name: /^Checkout/ })).first().click();
  await expect(page).toHaveURL(/\/checkout/);

  // 4. Isi data pengambilan dan buat pesanan
  await page.getByRole("tab", { name: "Ambil di toko" }).click();
  await page.getByLabel("Nama penerima").fill("Penerima E2E");
  await page.getByLabel("Nomor telepon").fill("081234567890");
  await page.getByRole("button", { name: "Buat pesanan" }).click();

  // 5. Pesanan berhasil
  await expect(page).toHaveURL(/\/pesanan\/[^/]+\/(berhasil|bayar)/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Pesanan berhasil dibuat!" })).toBeVisible();
});

test("pengunjung yang belum login diarahkan ke halaman masuk saat checkout", async ({
  page,
}) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/masuk/);
});
