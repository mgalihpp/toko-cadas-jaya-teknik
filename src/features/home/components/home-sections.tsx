import { TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { CategoryGlyph, type CategoryGlyphName } from "@/components/shared/category-glyph";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { catalogHref } from "@/features/catalog";
import { cn } from "@/lib/utils";

/*
 * Kerangka bagian beranda. Dipakai bersama oleh beranda asli dan `HomeSkeleton`,
 * supaya ukuran keduanya selalu sama.
 */

type SectionProps = { children: React.ReactNode };

const NEW_HREF = catalogHref({ condition: "baru" });
const USED_HREF = catalogHref({ condition: "bekas" });

export const MAX_CATEGORIES = 8;
export const MAX_DESKTOP_CATEGORIES = 9;

export function CategoryGrid({ children }: SectionProps) {
  return (
    <section
      id="kategori"
      aria-label="Kategori"
      className="grid grid-cols-5 gap-y-3 bg-white px-2 py-3.5 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-3 lg:bg-transparent lg:px-0 lg:pt-7 lg:pb-2"
    >
      {children}
    </section>
  );
}

const tileClass = "flex flex-col items-center gap-1.5 lg:gap-2";
const tileIconClass = "size-[52px] rounded-2xl lg:size-[68px]";
const tileLabelClass = "text-xs lg:text-[13px] lg:leading-[1.35]";

export function Tile({
  href,
  label,
  glyph,
  className,
}: {
  href: string;
  label: string;
  glyph: CategoryGlyphName;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(tileClass, className)}>
      <span className={cn("flex items-center justify-center bg-brand-100", tileIconClass)}>
        <CategoryGlyph name={glyph} className="size-8 text-brand-600 lg:size-11" />
      </span>
      <span className={cn("line-clamp-1 w-full text-center font-medium text-ink-900", tileLabelClass)}>{label}</span>
    </Link>
  );
}

export function TileSkeleton() {
  return (
    <div aria-hidden className={tileClass}>
      <Skeleton className={tileIconClass} />
      <SkeletonText className={tileLabelClass} bar="w-11 lg:w-16" />
    </div>
  );
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-[13px] font-bold text-brand-600">
      {children}
    </Link>
  );
}

/** Lebar kartu produk di baris geser versi HP. */
export const PHONE_ROW_CARD = "w-[138px] shrink-0";

const phoneRow = "cjt-no-scrollbar flex gap-2.5 overflow-x-auto px-3";

export function PhoneFeatured({ children }: SectionProps) {
  return (
    <>
      <div className="h-2" />
      <section className="flex flex-col gap-2.5 bg-white py-3">
        <div className="flex items-center gap-2 px-3">
          <h2 className="flex-1 text-base font-bold text-ink-900">Unggulan minggu ini</h2>
          <SectionLink href={NEW_HREF}>Semua</SectionLink>
        </div>
        <div className={phoneRow}>{children}</div>
      </section>
    </>
  );
}

export function PhoneUsed({ children }: SectionProps) {
  return (
    <>
      <div className="h-2" />
      <section className="flex flex-col gap-2.5 bg-warning-soft py-3">
        <div className="flex items-center gap-1.5 px-3">
          <TriangleAlertIcon className="size-[18px] text-warning" strokeWidth={2} />
          <h2 className="flex-1 text-base font-bold text-warning">Barang bekas, jumlah terbatas</h2>
          <SectionLink href={USED_HREF}>Semua</SectionLink>
        </div>
        <div className={phoneRow}>{children}</div>
      </section>
    </>
  );
}

export function PhoneRecommended({ children }: SectionProps) {
  return (
    <>
      <div className="h-2" />
      <section className="bg-white">
        <h2 className="sticky top-[100px] z-20 border-b-2 border-brand-600 bg-white py-3 text-center text-base font-bold text-brand-600">
          Rekomendasi
        </h2>
        <div className="grid grid-cols-2 gap-2.5 p-3">{children}</div>
      </section>
    </>
  );
}

function DesktopHeading({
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

const desktopGrid = "grid grid-cols-5 gap-5";

export function DesktopFeatured({ children }: SectionProps) {
  return (
    <section className="py-7">
      <DesktopHeading title="Unggulan minggu ini" href={NEW_HREF} link="Lihat semua" />
      <div className={desktopGrid}>{children}</div>
    </section>
  );
}

/** Kartu info mengisi sisa kolom di baris barang bekas. */
const NOTICE_SPAN: Record<number, string> = { 1: "col-span-4", 2: "col-span-3", 3: "col-span-2" };

export function DesktopUsed({ count, children }: SectionProps & { count: number }) {
  return (
    <section className="cjt-full-bleed bg-warning-soft py-7">
      <DesktopHeading
        title="Barang bekas, jumlah terbatas"
        href={USED_HREF}
        link="Lihat semua bekas"
        className="text-warning"
      />
      <div className={desktopGrid}>
        {children}
        <div
          className={cn(
            "flex flex-col justify-center gap-2 rounded-[12px] border border-warning-border bg-white p-7",
            NOTICE_SPAN[count],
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
  );
}

export function DesktopRecommended({ children }: SectionProps) {
  return (
    <section className="pt-7">
      <DesktopHeading title="Rekomendasi untukmu" href="/produk" link="Lihat semua" />
      <div className={desktopGrid}>{children}</div>
    </section>
  );
}
