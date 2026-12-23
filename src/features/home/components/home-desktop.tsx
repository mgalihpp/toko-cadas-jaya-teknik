import { catalogHref, ProductCard, type ProductCardData } from "@/features/catalog";
import { HERO_PHOTOS, pickDesktopSections } from "../picks";
import { HeroCarousel, type HeroPhoto, type HeroSlide } from "./hero-carousel";
import { DesktopFeatured, DesktopRecommended, DesktopUsed } from "./home-sections";

const USED_HREF = catalogHref({ condition: "bekas" });
const NEW_HREF = catalogHref({ condition: "baru" });

function withPhotoFirst(products: ProductCardData[]) {
  return [...products.filter((p) => p.image), ...products.filter((p) => !p.image)];
}

const mainSlide = (photos: HeroPhoto[] | null): HeroSlide => ({
  id: "utama",
  badge: "Pesta alat teknik",
  title: "Alat teknik baru dan bekas, harga dan stok jelas",
  text: "Pilih bor, gerinda, kompresor, dan mesin lain. Pesan lewat website, bayar tunai atau transfer.",
  actions: [
    { href: "/produk", label: "Lihat katalog" },
    { href: USED_HREF, label: "Barang bekas" },
  ],
  photos,
});

const usedSlide = (photos: HeroPhoto[] | null): HeroSlide => ({
  id: "bekas",
  badge: "Barang bekas",
  title: "Cari yang lebih hemat? Cek barang bekas",
  text: "Jumlahnya terbatas. Lihat foto, harga, dan sisa unitnya sebelum kamu pesan.",
  actions: [
    { href: USED_HREF, label: "Lihat barang bekas" },
    { href: NEW_HREF, label: "Barang baru" },
  ],
  photos,
});

const ORDER_STEPS_SLIDE: HeroSlide = {
  id: "cara-pesan",
  badge: "Cara pesan",
  title: "Pesan dari rumah, kirim atau ambil di toko",
  text: "Tidak perlu telepon dulu. Harga dan stok sudah tertera di setiap produk.",
  actions: [
    { href: "/produk", label: "Mulai belanja" },
    { href: "/kontak", label: "Kontak toko" },
  ],
  steps: [
    { title: "Pilih barang", text: "Masukkan ke keranjang" },
    { title: "Checkout", text: "Stok langsung dikunci" },
    { title: "Bayar", text: "Tunai atau transfer" },
    { title: "Terima barang", text: "Dikirim atau ambil sendiri" },
  ],
};

function heroSlides(latest: ProductCardData[], used: ProductCardData[]): HeroSlide[] {
  const usedPhotos = withPhotoFirst(used).slice(0, HERO_PHOTOS);
  const fresh = withPhotoFirst(latest.filter((p) => p.condition === "baru"));
  const freshCount = HERO_PHOTOS - Math.min(usedPhotos.length, 1);
  const main = [...fresh.slice(0, freshCount), ...usedPhotos].slice(0, HERO_PHOTOS);
  return [mainSlide(main), ...(usedPhotos.length > 0 ? [usedSlide(usedPhotos)] : []), ORDER_STEPS_SLIDE];
}

export function DesktopHero({ latest, used }: { latest: ProductCardData[]; used: ProductCardData[] }) {
  return <HeroCarousel slides={heroSlides(latest, used)} />;
}

export function DesktopHeroSkeleton() {
  return <HeroCarousel slides={[mainSlide(null), usedSlide(null), ORDER_STEPS_SLIDE]} />;
}

function productCards(products: ProductCardData[]) {
  return products.map((product) => <ProductCard key={product.id} product={product} />);
}

export function DesktopSections({
  latest,
  usedPicks,
}: {
  latest: ProductCardData[];
  usedPicks: ProductCardData[];
}) {
  const { featured, used, recommended } = pickDesktopSections(latest, usedPicks);
  return (
    <>
      {featured.length > 0 ? <DesktopFeatured>{productCards(featured)}</DesktopFeatured> : null}
      {used.length > 0 ? <DesktopUsed count={used.length}>{productCards(used)}</DesktopUsed> : null}
      {recommended.length > 0 ? <DesktopRecommended>{productCards(recommended)}</DesktopRecommended> : null}
    </>
  );
}
