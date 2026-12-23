import { LayoutGridIcon, MoreHorizontalIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { catalogHref, ProductCard } from "@/features/catalog";
import { cn } from "@/lib/utils";
import { getCategories, getLatestProducts, getUsedPicks } from "../data";
import { categoryIcon } from "./category-icon";
import { HeroBanner } from "./hero-banner";
import { DesktopHero, DesktopSections } from "./home-desktop";
import { HomeHeader, HomeNotice } from "./home-header";

const MAX_CATEGORIES = 8;
const MAX_DESKTOP_CATEGORIES = 9;
const FEATURED = 6;
const MOBILE_LATEST = 12;

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-[13px] font-bold text-brand-600">
      {children}
    </Link>
  );
}

function Tile({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn("flex flex-col items-center gap-1.5 lg:gap-2", className)}>
      <span className="flex size-[52px] items-center justify-center rounded-2xl bg-brand-100 lg:size-[68px]">
        {children}
      </span>
      <span className="line-clamp-1 w-full text-center text-xs font-medium text-ink-900 lg:text-[13px] lg:leading-[1.35]">{label}</span>
    </Link>
  );
}

export async function HomePage() {
  const [categories, latest, used] = await Promise.all([
    getCategories(),
    getLatestProducts(),
    getUsedPicks(),
  ]);
  const shown = categories.slice(0, MAX_DESKTOP_CATEGORIES);
  const mobileLatest = latest.slice(0, MOBILE_LATEST);
  const featured = mobileLatest.filter((p) => p.condition === "baru").slice(0, FEATURED);
  const featuredIds = new Set(featured.map((p) => p.id));
  const recommended = mobileLatest.filter((p) => !featuredIds.has(p.id)).slice(0, 6);
  const heroImages = latest.flatMap((p) => (p.image ? [p.image] : [])).slice(0, 3);

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-30 lg:hidden">
        <HomeNotice />
        <HomeHeader />
      </div>
      <div className="lg:hidden">
        <HeroBanner images={heroImages} />
      </div>
      <div className="hidden lg:block">
        <DesktopHero latest={latest} used={used.items} />
      </div>

      <section
        id="kategori"
        aria-label="Kategori"
        className="grid grid-cols-5 gap-y-3 bg-white px-2 py-3.5 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-3 lg:bg-transparent lg:px-0 lg:pt-7 lg:pb-2"
      >
        <Tile href="/produk" label="Semua" className="lg:hidden">
          <LayoutGridIcon className="size-6 text-brand-600" strokeWidth={1.8} />
        </Tile>
        {shown.map((category, index) => {
          const Icon = categoryIcon(category.slug, category.icon);
          return (
            <Tile
              key={category.id}
              href={catalogHref({ categorySlug: category.slug })}
              label={category.name}
              className={index >= MAX_CATEGORIES ? "hidden lg:flex" : undefined}
            >
              <Icon className="size-6 text-brand-600 lg:size-8" strokeWidth={1.8} />
            </Tile>
          );
        })}
        {categories.length > MAX_CATEGORIES ? (
          <Tile href="/produk" label="Lainnya" className="lg:hidden">
            <MoreHorizontalIcon className="size-6 text-brand-600" strokeWidth={1.8} />
          </Tile>
        ) : null}
      </section>

      <div className="hidden lg:block">
        <DesktopSections latest={latest} usedPicks={used.items} />
      </div>

      <div className="flex flex-col lg:hidden">
        {featured.length > 0 ? (
          <>
            <div className="h-2" />
            <section className="flex flex-col gap-2.5 bg-white py-3">
              <div className="flex items-center gap-2 px-3">
                <h2 className="flex-1 text-base font-bold text-ink-900">Unggulan minggu ini</h2>
                <SectionLink href={catalogHref({ condition: "baru" })}>Semua</SectionLink>
              </div>
              <div className="cjt-no-scrollbar flex gap-2.5 overflow-x-auto px-3">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} className="w-[138px] shrink-0" />
                ))}
              </div>
            </section>
          </>
        ) : null}

        {used.items.length > 0 ? (
          <>
            <div className="h-2" />
            <section className="flex flex-col gap-2.5 bg-warning-soft py-3">
              <div className="flex items-center gap-1.5 px-3">
                <TriangleAlertIcon className="size-[18px] text-warning" strokeWidth={2} />
                <h2 className="flex-1 text-base font-bold text-warning">Barang bekas, jumlah terbatas</h2>
                <SectionLink href={catalogHref({ condition: "bekas" })}>Semua</SectionLink>
              </div>
              <div className="cjt-no-scrollbar flex gap-2.5 overflow-x-auto px-3">
                {used.items.map((product) => (
                  <ProductCard key={product.id} product={product} className="w-[138px] shrink-0" />
                ))}
              </div>
            </section>
          </>
        ) : null}

        {recommended.length > 0 ? (
          <>
            <div className="h-2" />
            <section className="bg-white">
              <h2 className="sticky top-[100px] z-20 border-b-2 border-brand-600 bg-white py-3 text-center text-base font-bold text-brand-600">
                Rekomendasi
              </h2>
              <div className="grid grid-cols-2 gap-2.5 p-3">
                {recommended.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          </>
        ) : null}
      </div>

      {latest.length === 0 && used.items.length === 0 ? (
        <p className="m-3 rounded-xl lg:mx-0 lg:mt-7 lg:mb-0 border border-dashed border-ink-300 bg-white px-6 py-12 text-center text-sm text-ink-500">
          Produk belum tersedia di katalog. Cek lagi nanti atau hubungi toko.
        </p>
      ) : null}
    </div>
  );
}
