import { TruckIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { catalogHref } from "@/features/catalog";
import { getCategories, getStoreSettings } from "@/features/home/data";
import { whatsAppLink } from "@/lib/whatsapp";
import { CategoryRowGate } from "./category-row-gate";
import { StoreDesktopBar } from "./store-desktop-bar";

const MAX_CATEGORIES = 8;

const container = "mx-auto w-full max-w-[1200px] px-6 xl:px-0";

async function CategoryRow() {
  const categories = await getCategories().catch(() => []);
  const link = "shrink-0 text-sm font-medium text-ink-900 hover:text-brand-600";
  return (
    <nav aria-label="Kategori" className="flex h-[46px] items-center border-b border-ink-200 bg-white">
      <div className={`${container} flex items-center gap-[26px] overflow-hidden`}>
        <Link href="/produk" className={link}>
          Semua kategori
        </Link>
        {categories.slice(0, MAX_CATEGORIES).map((category) => (
          <Link key={category.id} href={catalogHref({ categorySlug: category.slug })} className={link}>
            {category.name}
          </Link>
        ))}
        <Link
          href={catalogHref({ condition: "bekas" })}
          className="ml-auto shrink-0 text-sm font-bold text-[#8A5300] hover:underline"
        >
          Barang bekas
        </Link>
      </div>
    </nav>
  );
}

async function HelpLink() {
  const settings = await getStoreSettings().catch(() => null);
  const href = settings ? whatsAppLink(settings.phone, "Halo, saya butuh bantuan belanja di Cadas Jaya Teknik.") : null;
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
      Bantuan
    </a>
  );
}

/** Header toko untuk layar lebar (lg ke atas). Di HP tetap pakai header mobile per halaman. */
export function StoreDesktopHeader() {
  return (
    <header className="hidden shrink-0 lg:block">
      <div className="flex h-[34px] items-center bg-brand-900 text-xs text-[#CFE4F6]">
        <div className={`${container} flex items-center gap-3.5`}>
          <TruckIcon className="size-3.5 shrink-0 text-brand-300" strokeWidth={2} />
          <span className="flex-1">Kirim atau ambil di toko. Bayar tunai atau transfer.</span>
          <Link href="/kontak" className="hover:text-white hover:underline">
            Kontak dan lokasi
          </Link>
          <Suspense fallback={null}>
            <HelpLink />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<div className="h-20 bg-gradient-to-b from-brand-700 to-brand-600" />}>
        <StoreDesktopBar />
      </Suspense>
      <Suspense fallback={null}>
        <CategoryRowGate>
          <Suspense fallback={<div className="h-[46px] border-b border-ink-200 bg-white" />}>
            <CategoryRow />
          </Suspense>
        </CategoryRowGate>
      </Suspense>
    </header>
  );
}
