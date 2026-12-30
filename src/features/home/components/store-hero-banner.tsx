import Link from "next/link";

const DESKTOP_SRC = "/images/banner-cadas-jaya-teknik-desktop.webp?v=3";
const MOBILE_SRC = "/images/banner-cadas-jaya-teknik-mobile.webp?v=5";
const BANNER_ALT =
  "Cadas Jaya Teknik. Bor, gerinda, dan kompresor. Alat teknik baru dan bekas, harga dan stok jelas. Lihat katalog.";

export function StoreHeroBanner() {
  return (
    <section aria-label="Sorotan toko">
      <h1 className="sr-only">Alat teknik baru dan bekas, harga dan stok jelas</h1>
      <Link
        href="/produk"
        className="mx-3 mt-3 block overflow-hidden rounded-[14px] outline-none focus-visible:ring-3 focus-visible:ring-brand-300 lg:mx-0 lg:mt-5 lg:rounded-[16px]"
      >
        <picture>
          <source media="(min-width: 1024px)" srcSet={DESKTOP_SRC} width={1920} height={640} />
          {/* Banner statis di public; next/image tidak mengatur art direction lewat picture. */}
          <img
            src={MOBILE_SRC}
            alt={BANNER_ALT}
            width={1200}
            height={400}
            fetchPriority="high"
            decoding="async"
            className="aspect-[3/1] h-auto w-full object-cover"
          />
        </picture>
      </Link>
    </section>
  );
}

export function StoreHeroBannerSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-3 mt-3 aspect-[3/1] animate-pulse rounded-[14px] bg-brand-700 lg:mx-0 lg:mt-5 lg:rounded-[16px]"
    />
  );
}
