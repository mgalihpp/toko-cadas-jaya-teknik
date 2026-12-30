import { ProductCard, type ProductCardData } from "@/features/catalog";
import { pickDesktopSections } from "../picks";
import { DesktopFeatured, DesktopRecommended, DesktopUsed } from "./home-sections";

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
