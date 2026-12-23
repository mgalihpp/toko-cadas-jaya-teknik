import { catalogHref, ProductCard, type ProductCardData } from "@/features/catalog";
import { resolveCategoryIcon } from "@/lib/category-icons";
import { getCategories, getLatestProducts, getUsedPicks } from "../data";
import { HeroBanner } from "./hero-banner";
import { DesktopHero, DesktopSections } from "./home-desktop";
import { HomeHeader, HomeNotice } from "./home-header";
import {
  CategoryGrid,
  MAX_CATEGORIES,
  MAX_DESKTOP_CATEGORIES,
  PhoneFeatured,
  PhoneRecommended,
  PHONE_ROW_CARD,
  PhoneUsed,
  Tile,
} from "./home-sections";

const FEATURED = 6;
const MOBILE_LATEST = 12;

function phoneCards(products: ProductCardData[], className?: string) {
  return products.map((product) => <ProductCard key={product.id} product={product} className={className} />);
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

      <CategoryGrid>
        <Tile href="/produk" label="Semua" glyph="all" />
        {shown.map((category, index) => (
          <Tile
            key={category.id}
            href={catalogHref({ categorySlug: category.slug })}
            label={category.name}
            glyph={resolveCategoryIcon(category.icon, category.slug)}
            className={index >= MAX_CATEGORIES ? "hidden lg:flex" : undefined}
          />
        ))}
        {categories.length > MAX_CATEGORIES ? (
          <Tile href="/produk" label="Lainnya" glyph="more" className="lg:hidden" />
        ) : null}
      </CategoryGrid>

      <div className="hidden lg:block">
        <DesktopSections latest={latest} usedPicks={used.items} />
      </div>

      <div className="flex flex-col lg:hidden">
        {featured.length > 0 ? <PhoneFeatured>{phoneCards(featured, PHONE_ROW_CARD)}</PhoneFeatured> : null}
        {used.items.length > 0 ? <PhoneUsed>{phoneCards(used.items, PHONE_ROW_CARD)}</PhoneUsed> : null}
        {recommended.length > 0 ? <PhoneRecommended>{phoneCards(recommended)}</PhoneRecommended> : null}
      </div>

      {latest.length === 0 && used.items.length === 0 ? (
        <p className="m-3 rounded-xl lg:mx-0 lg:mt-7 lg:mb-0 border border-dashed border-ink-300 bg-white px-6 py-12 text-center text-sm text-ink-500">
          Produk belum tersedia di katalog. Cek lagi nanti atau hubungi toko.
        </p>
      ) : null}
    </div>
  );
}
