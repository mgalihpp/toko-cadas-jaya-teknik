import { PackageXIcon } from "lucide-react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MLink } from "@/components/mobile/m-button";
import { ProductNotFound } from "./status-views";

export function ProductDetailNotFound() {
  return (
    <>
      <div className="flex flex-1 flex-col lg:hidden">
        <ProductNotFound />
      </div>
      <div className="hidden lg:block">
        <DesktopBreadcrumb items={[{ label: "Katalog", href: "/produk" }, { label: "Produk tidak ditemukan" }]} />
        <section className="flex flex-col items-center gap-3 rounded-[12px] border border-ink-200 bg-white px-6 py-[72px] text-center">
          <span className="mb-2 flex size-24 items-center justify-center rounded-full bg-brand-100">
            <PackageXIcon className="size-11 text-brand-600" strokeWidth={1.8} />
          </span>
          <h1 className="text-[22px] leading-[1.35] font-bold text-ink-900">Produk ini sudah tidak tersedia</h1>
          <p className="text-[15px] text-ink-500">Mungkin sudah terjual atau tidak dijual lagi.</p>
          <MLink href="/produk" className="mt-3 px-6">
            Kembali ke katalog
          </MLink>
        </section>
      </div>
    </>
  );
}
