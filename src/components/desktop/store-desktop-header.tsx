import { TruckIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getStoreSettings } from "@/features/home/data";
import { whatsAppLink } from "@/lib/whatsapp";
import { StoreDesktopBar, StoreDesktopBarSkeleton } from "./store-desktop-bar";

const container = "mx-auto w-full max-w-[1200px] px-6 xl:px-0";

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

/**
 * Header toko untuk layar lebar (lg ke atas). Di HP tetap pakai header mobile per halaman.
 * Saat di-scroll, baris info 34px ikut naik dan bar biru 80px menempel di atas.
 */
export function StoreDesktopHeader() {
  return (
    <header className="sticky -top-[34px] z-30 hidden shrink-0 lg:block">
      <div className="flex h-[34px] items-center bg-brand-900 text-xs text-[#CFE4F6]">
        <div className={`${container} flex items-center gap-3.5`}>
          <TruckIcon className="size-3.5 shrink-0 text-brand-300" strokeWidth={2} />
          <span className="flex-1">Kirim atau ambil di toko. Bayar tunai atau transfer.</span>
          <Link href="/kontak" className="hover:text-white hover:underline">
            Kontak dan lokasi
          </Link>
          <Suspense fallback={<span className="invisible">Bantuan</span>}>
            <HelpLink />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<StoreDesktopBarSkeleton />}>
        <StoreDesktopBar />
      </Suspense>
    </header>
  );
}
