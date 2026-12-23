import { TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { catalogHref, ProductCard, type ProductCardData } from "@/features/catalog";
import { cn } from "@/lib/utils";
import { pickDesktopSections } from "../picks";
import { HeroCarousel, type HeroSlide } from "./hero-carousel";

const HERO_PHOTOS = 4;
const USED_HREF = catalogHref({ condition: "bekas" });
const NEW_HREF = catalogHref({ condition: "baru" });

/** Kartu info mengisi sisa kolom di baris barang bekas. */
const NOTICE_SPAN: Record<number, string> = { 1: "col-span-4", 2: "col-span-3", 3: "col-span-2" };

function withPhotoFirst(products: ProductCardData[]) {
  return [...products.filter((p) => p.image), ...products.filter((p) => !p.image)];
}

function heroSlides(latest: ProductCardData[], used: ProductCardData[]): HeroSlide[] {
  const usedPhotos = withPhotoFirst(used).slice(0, HERO_PHOTOS);
  const fresh = withPhotoFirst(latest.filter((p) => p.condition === "baru"));
  const freshCount = HERO_PHOTOS - Math.min(usedPhotos.length, 1);
  const main = [...fresh.slice(0, freshCount), ...usedPhotos].slice(0, HERO_PHOTOS);

  const slides: HeroSlide[] = [
    {
      id: "utama",
      badge: "Pesta alat teknik",
      title: "Alat teknik baru dan bekas, harga dan stok jelas",
      text: "Pilih bor, gerinda, kompresor, dan mesin lain. Pesan lewat website, bayar tunai atau transfer.",
      actions: [
        { href: "/produk", label: "Lihat katalog" },
        { href: USED_HREF, label: "Barang bekas" },
      ],
      photos: main,
    },
  ];
  if (usedPhotos.length > 0) {
    slides.push({
      id: "bekas",
      badge: "Barang bekas",
      title: "Cari yang lebih hemat? Cek barang bekas",
      text: "Jumlahnya terbatas. Lihat foto, harga, dan sisa unitnya sebelum kamu pesan.",
      actions: [
        { href: USED_HREF, label: "Lihat barang bekas" },
        { href: NEW_HREF, label: "Barang baru" },
      ],
      photos: usedPhotos,
    });
  }
  slides.push({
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
  });
  return slides;
}

export function DesktopHero({ latest, used }: { latest: ProductCardData[]; used: ProductCardData[] }) {
  return <HeroCarousel slides={heroSlides(latest, used)} />;
}

function SectionHeading({
  title,
  href,
  link,
  className,
}: {
  title: string;
  href: string;
  link: string;
  className?: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <h2 className={cn("flex-1 text-[22px] leading-[1.35] font-bold text-ink-900", className)}>{title}</h2>
      <Link href={href} className="text-sm leading-[1.35] font-bold text-brand-600 hover:underline">
        {link}
      </Link>
    </div>
  );
}

const grid = "grid grid-cols-5 gap-5";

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
      {featured.length > 0 ? (
        <section className="py-7">
          <SectionHeading title="Unggulan minggu ini" href={NEW_HREF} link="Lihat semua" />
          <div className={grid}>
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {used.length > 0 ? (
        <section className="cjt-full-bleed bg-warning-soft py-7">
          <SectionHeading
            title="Barang bekas, jumlah terbatas"
            href={USED_HREF}
            link="Lihat semua bekas"
            className="text-warning"
          />
          <div className={grid}>
            {used.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            <div
              className={cn(
                "flex flex-col justify-center gap-2 rounded-[12px] border border-warning-border bg-white p-7",
                NOTICE_SPAN[used.length],
              )}
            >
              <TriangleAlertIcon className="size-9 text-warning" strokeWidth={2} />
              <h3 className="text-base leading-[1.35] font-bold text-warning">Stok bekas hanya 1 atau 2 unit</h3>
              <p className="text-[13px] leading-[1.35] text-ink-900">
                Stok dikunci saat checkout, jadi satu unit tidak bisa dipesan dua orang.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {recommended.length > 0 ? (
        <section className="pt-7">
          <SectionHeading title="Rekomendasi untukmu" href="/produk" link="Lihat semua" />
          <div className={grid}>
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
