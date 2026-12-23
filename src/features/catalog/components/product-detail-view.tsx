"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { CheckIcon, StoreIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { Stars } from "@/components/shared";
import { SkeletonText } from "@/components/ui/skeleton";
import { todayHours } from "@/features/admin-settings/hours";
import { ProductReviews } from "@/features/reviews";
import { formatRating, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { catalogHref, RELATED_LIMIT } from "../schemas";
import type { ProductDetail } from "../types";
import { ProductBuyBar } from "./product-buy-box";
import { ProductBadge, ProductCard } from "./product-card";
import { DESKTOP_RELATED_LIMIT, productDetailRelatedInput } from "./product-detail-related";
import { ProductDetailTabs } from "./product-detail-tabs";
import { ProductGallery } from "./product-gallery";
import { ProductCardSkeleton } from "./skeletons";

export function Divider() {
  return <div className="h-2 shrink-0 bg-ink-50 lg:hidden" />;
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-ink-200 py-[9px] last:border-b-0">
      <dt className="w-[110px] shrink-0 text-sm text-ink-500">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm font-medium text-ink-900">{value}</dd>
    </div>
  );
}

export function StoreCard({ className }: { className?: string }) {
  const trpc = useTRPC();
  const { data, isPending } = useQuery(trpc.settings.get.queryOptions());
  const hours = data?.openingHours ? todayHours(data.openingHours) : null;
  return (
    <section className={cn("flex items-center gap-2.5 bg-white p-3", className)}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100">
        <StoreIcon className="size-6 text-brand-600" strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-bold text-ink-900">Cadas Jaya Teknik</p>
        {isPending ? <SkeletonText className="text-xs" bar="w-40" /> : null}
        {hours ? (
          <p className={cn("text-xs font-medium", hours.open ? "text-success" : "text-ink-500")}>
            {hours.open
              ? `Buka hari ini ${hours.from.replace(":", ".")} – ${hours.to.replace(":", ".")}`
              : "Tutup hari ini"}
          </p>
        ) : null}
      </div>
      <Link
        href="/kontak"
        className="shrink-0 rounded-lg border-[1.5px] border-brand-600 px-3 py-2 lg:px-3.5 lg:py-[9px] lg:leading-[1.2] lg:hover:bg-brand-50 text-[13px] font-bold text-brand-700"
      >
        Lihat kontak
      </Link>
    </section>
  );
}

const relatedClass = "flex flex-col gap-2.5 bg-white p-3 lg:mt-9 lg:gap-4 lg:bg-transparent lg:p-0";
const relatedTitleClass = "flex-1 text-base font-bold text-ink-900 lg:text-[22px] lg:leading-[1.35]";
const relatedGridClass =
  "cjt-no-scrollbar flex gap-2.5 overflow-x-auto lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible";
const relatedCardClass = "w-[138px] shrink-0 lg:w-auto";

export function RelatedProductsSkeleton() {
  return (
    <>
      <Divider />
      <div className={relatedClass} aria-hidden>
        <p className={relatedTitleClass}>Produk serupa</p>
        <div className={relatedGridClass}>
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} className={relatedCardClass} />
          ))}
        </div>
      </div>
    </>
  );
}

function RelatedProducts({ product }: { product: ProductDetail }) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.catalog.products.queryOptions(productDetailRelatedInput(product.categorySlug)),
  );
  const items = data.items.filter((p) => p.id !== product.id).slice(0, DESKTOP_RELATED_LIMIT);
  if (items.length === 0) return null;
  return (
    <>
      <Divider />
      <section className={relatedClass} aria-labelledby="produk-serupa">
        <div className="flex items-center">
          <h2 id="produk-serupa" className={relatedTitleClass}>
            Produk serupa
          </h2>
          <Link
            href={catalogHref({ categorySlug: product.categorySlug })}
            className="text-[13px] font-bold text-brand-600 lg:hidden"
          >
            Semua
          </Link>
        </div>
        <div className={relatedGridClass}>
          {items.map((item, i) => (
            <ProductCard
              key={item.id}
              product={item}
              className={cn(relatedCardClass, i >= RELATED_LIMIT && "max-lg:hidden")}
            />
          ))}
        </div>
      </section>
    </>
  );
}

/** Garansi dan nilai kondisi hanya tampil kalau memang diisi di spesifikasi produk. */
function SpecBadge({ prefix, value }: { prefix: string; value: string | undefined }) {
  if (!value) return null;
  const label = value.toLowerCase().startsWith(prefix.toLowerCase()) ? value : `${prefix} ${value}`;
  return (
    <span className="hidden items-center rounded-md bg-success-soft px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-success lg:inline-flex">
      {label}
    </span>
  );
}

export function ProductDetailView({ slug }: { slug: string }) {
  const trpc = useTRPC();
  const { data: product } = useSuspenseQuery(trpc.catalog.productBySlug.queryOptions({ slug }));
  const available = Math.max(0, Number(product.available));
  const used = product.condition === "bekas";
  const specs = Object.entries(product.specs ?? {}).filter(([key, value]) => key && value);
  const spec = (name: string) => specs.find(([key]) => key.trim().toLowerCase() === name)?.[1];
  const conditionNote = spec("kondisi");
  const conditionLabel = used ? "Bekas" : "Baru";
  const specRows = [
    { label: "Kondisi", value: conditionNote ? `${conditionLabel}, ${conditionNote}` : conditionLabel },
    { label: "Kategori", value: product.categoryName },
    ...specs
      .filter(([key]) => key.trim().toLowerCase() !== "kondisi")
      .map(([label, value]) => ({ label, value })),
    { label: "Stok", value: `${available} unit` },
  ];
  const description = product.description || "Deskripsi belum diisi untuk produk ini.";

  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <DesktopBreadcrumb
        items={[
          { label: "Katalog", href: "/produk" },
          { label: product.categoryName, href: catalogHref({ categorySlug: product.categorySlug }) },
          { label: product.name },
        ]}
      />
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-9">
        <ProductGallery
          productId={product.id}
          images={product.images}
          name={product.name}
          className="lg:w-[46.6667%] lg:shrink-0"
        />

        <div className="flex flex-col lg:min-w-0 lg:flex-1 lg:gap-3.5">
          <section className="flex flex-col gap-2 bg-white p-3 lg:gap-3.5 lg:bg-transparent lg:p-0">
            <div className="flex items-center gap-1.5 lg:gap-2">
              <ProductBadge kind={product.condition} />
              {available <= 0 ? <ProductBadge kind="habis" /> : null}
              <SpecBadge prefix="Kondisi" value={conditionNote} />
              <SpecBadge prefix="Garansi" value={spec("garansi")} />
            </div>
            <p className="text-[26px] leading-[1.35] font-bold text-brand-700 lg:order-1 lg:text-4xl lg:leading-[1.35]">
              {formatRupiah(product.price)}
            </p>
            <h1 className="text-base leading-[1.35] font-medium text-ink-900 lg:text-[28px] lg:leading-tight lg:font-bold">
              {product.name}
            </h1>
            {product.ratingAvg !== null ? (
              <a href="#ulasan" className="group flex items-center gap-1.5 lg:gap-2 lg:self-start">
                <Stars
                  value={product.ratingAvg}
                  label={`Rating rata-rata ${formatRating(product.ratingAvg)} dari 5`}
                  className="lg:size-4"
                />
                <span className="text-[13px] font-bold text-ink-900 lg:text-[15px]">
                  {formatRating(product.ratingAvg)}
                </span>
                <span className="text-[13px] text-ink-500 lg:hidden">· {product.reviewCount} ulasan</span>
                <span className="hidden text-[15px] font-medium text-brand-600 group-hover:underline lg:inline">
                  ({product.reviewCount} ulasan)
                </span>
              </a>
            ) : (
              <div className="flex items-center gap-1.5">
                <Stars value={0} label="Belum ada rating" className="lg:size-4" />
                <span className="text-[13px] text-ink-500 lg:text-[15px]">Belum ada ulasan</span>
              </div>
            )}
            {!used && available > 0 ? (
              <p className="order-2 hidden items-center gap-2 text-[15px] font-bold text-success lg:flex">
                <CheckIcon className="size-[18px]" strokeWidth={2.4} />
                Stok tersedia: {available} unit
              </p>
            ) : null}
            {used && available > 0 ? (
              <div className="flex gap-2.5 rounded-[10px] border border-warning-border bg-warning-soft p-3 lg:order-2">
                <TriangleAlertIcon className="size-5 shrink-0 text-warning" strokeWidth={2} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-bold text-warning">Barang bekas, stok {available} unit</p>
                  <p className="text-[13px] text-ink-900">
                    {available === 1
                      ? "Tersisa 1 unit. Barang akan kami sisihkan setelah kamu membuat pesanan."
                      : `Tersisa ${available} unit. Barang akan kami sisihkan saat kamu membuat pesanan.`}
                  </p>
                </div>
              </div>
            ) : null}
            {available <= 0 ? (
              <div className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3 lg:order-2">
                <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-bold text-error">Stok habis</p>
                  <p className="text-[13px] text-ink-900">
                    Unit ini sedang tidak tersedia. Cek lagi nanti atau lihat produk serupa di bawah.
                  </p>
                </div>
              </div>
            ) : null}
          </section>
          <ProductBuyBar product={product} />
          <StoreCard className="hidden rounded-[12px] border border-ink-200 p-3.5 lg:mt-1.5 lg:flex lg:gap-3" />
        </div>
      </div>

      <div className="lg:hidden">
        <Divider />
        <section className="bg-white p-3">
          <h2 className="text-base font-bold text-ink-900">Spesifikasi</h2>
          <dl className="flex flex-col">
            {specRows.map((row) => (
              <SpecRow key={row.label} {...row} />
            ))}
          </dl>
        </section>

        <Divider />
        <section className="flex flex-col gap-2 bg-white p-3">
          <h2 className="text-base font-bold text-ink-900">Deskripsi produk</h2>
          <p className="text-sm leading-normal whitespace-pre-line text-ink-900">{description}</p>
        </section>
      </div>
      <ProductDetailTabs
        specs={specRows}
        description={description}
        reviewCount={product.reviewCount}
        className="mt-7 hidden lg:block"
      />

      <Divider />
      <ProductReviews
        productId={product.id}
        ratingAvg={product.ratingAvg}
        reviewCount={product.reviewCount}
      />

      <Divider />
      <StoreCard className="lg:hidden" />

      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts product={product} />
      </Suspense>
    </div>
  );
}
