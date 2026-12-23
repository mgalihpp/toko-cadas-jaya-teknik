import { ProductCardSkeleton } from "@/features/catalog";
import { FEATURED_COUNT, RECOMMENDED_COUNT, USED_COUNT } from "../picks";
import { HeroBanner } from "./hero-banner";
import { DesktopHeroSkeleton } from "./home-desktop";
import { HomeHeader, HomeNotice } from "./home-header";
import {
  CategoryGrid,
  DesktopFeatured,
  DesktopRecommended,
  DesktopUsed,
  MAX_CATEGORIES,
  PHONE_ROW_CARD,
  PhoneFeatured,
  PhoneRecommended,
  PhoneUsed,
  Tile,
  TileSkeleton,
} from "./home-sections";

function cards(count: number, className?: string) {
  return Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} className={className} />);
}

export function HomeSkeleton() {
  return (
    <div className="flex flex-col">
      <p role="status" className="sr-only">
        Memuat beranda
      </p>
      <div className="sticky top-0 z-30 lg:hidden">
        <HomeNotice />
        <HomeHeader />
      </div>
      <div className="lg:hidden">
        <HeroBanner images={null} />
      </div>
      <div className="hidden lg:block">
        <DesktopHeroSkeleton />
      </div>

      <CategoryGrid>
        <Tile href="/produk" label="Semua" glyph="all" />
        {Array.from({ length: MAX_CATEGORIES }, (_, i) => (
          <TileSkeleton key={i} />
        ))}
      </CategoryGrid>

      <div className="hidden lg:block">
        <DesktopFeatured>{cards(FEATURED_COUNT)}</DesktopFeatured>
        <DesktopUsed count={USED_COUNT}>{cards(USED_COUNT)}</DesktopUsed>
        <DesktopRecommended>{cards(RECOMMENDED_COUNT)}</DesktopRecommended>
      </div>

      <div className="flex flex-col lg:hidden">
        <PhoneFeatured>{cards(3, PHONE_ROW_CARD)}</PhoneFeatured>
        <PhoneUsed>{cards(3, PHONE_ROW_CARD)}</PhoneUsed>
        <PhoneRecommended>{cards(6)}</PhoneRecommended>
      </div>
    </div>
  );
}
