import { HomeIcon, LockIcon } from "lucide-react";
import { MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";

export function AccessDenied() {
  return (
    <div className="flex flex-1 flex-col lg:justify-center lg:bg-white">
      <TopBar title="Panel Admin" backHref="/" cart={false} className="lg:hidden" />
      <div className="flex flex-col items-center gap-3 px-6 py-24 text-center lg:gap-4">
        <span className="flex size-[110px] items-center justify-center rounded-full bg-warning-soft lg:size-[140px]">
          <LockIcon className="size-12 text-warning lg:size-[68px]" strokeWidth={1.6} />
        </span>
        <h2 className="text-xl font-bold text-ink-900 lg:text-[28px] lg:leading-[1.35]">Khusus pengelola toko</h2>
        <p className="text-sm text-ink-500 lg:max-w-[460px] lg:text-base lg:leading-[1.35]">
          Masuk dengan akun admin atau pemilik toko untuk membuka halaman ini.
        </p>
        <div className="flex flex-col items-center gap-3 lg:flex-row lg:gap-2.5">
          <MLink href="/admin/masuk" className="px-7 lg:h-[50px]">
            <LockIcon className="size-[18px]" />
            Masuk ke panel admin
          </MLink>
          <MLink href="/" variant="secondary" className="h-[46px] px-6 lg:h-[50px]">
            <HomeIcon className="size-[18px]" />
            Kembali ke beranda
          </MLink>
        </div>
      </div>
    </div>
  );
}
