import Link from "next/link";
import { Suspense } from "react";
import { catalogHref } from "@/features/catalog";
import { describeOpeningHours } from "@/features/contact/opening-hours";
import { getStoreSettings } from "@/features/home/data";

const link = "w-fit hover:text-white hover:underline";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-2.5 text-[13px] leading-[1.35] text-[#9FB7CC]">
      <h2 className="text-sm leading-[1.35] font-bold text-white">{title}</h2>
      {children}
    </div>
  );
}

async function StoreInfo() {
  const settings = await getStoreSettings().catch(() => null);
  if (!settings) {
    return (
      <Link href="/kontak" className={link}>
        Kontak dan lokasi
      </Link>
    );
  }
  return (
    <>
      <span>{settings.address}</span>
      <a href={`tel:${settings.phone}`} className={link}>
        {settings.phone}
      </a>
      <span>{describeOpeningHours(settings.openingHours)?.open}</span>
    </>
  );
}

/** Kaki halaman toko, hanya di desktop. */
export function StoreFooter() {
  return (
    <footer className="mt-auto hidden shrink-0 bg-toast pt-10 pb-7 lg:block">
      <div className="mx-auto w-full max-w-[1200px] px-6 xl:px-0">
        <div className="flex items-start gap-10">
          <div className="flex flex-[1.4] flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="Cadas Jaya Teknik" className="size-12" />
            <p className="max-w-[300px] text-[13px] leading-[1.35] text-[#9FB7CC]">
              Alat dan mesin teknik baru dan bekas. Harga, kondisi, dan stok jelas.
            </p>
          </div>
          <Column title="Belanja">
            <Link href="/produk" className={link}>Katalog</Link>
            <Link href={catalogHref({ condition: "baru" })} className={link}>Barang baru</Link>
            <Link href={catalogHref({ condition: "bekas" })} className={link}>Barang bekas</Link>
            <Link href="/#kategori" className={link}>Kategori</Link>
          </Column>
          <Column title="Akun">
            <Link href="/pesanan" className={link}>Pesanan saya</Link>
            <Link href="/keranjang" className={link}>Keranjang</Link>
            <Link href="/masuk" className={link}>Masuk atau daftar</Link>
          </Column>
          <Column title="Toko">
            <Suspense fallback={null}>
              <StoreInfo />
            </Suspense>
          </Column>
        </div>
        <p className="mt-7 border-t border-[#1E3A55] pt-7 text-xs leading-[1.35] text-[#7F98AE]">
          © 2026 Cadas Jaya Teknik. Kelompok 2.
        </p>
      </div>
    </footer>
  );
}
