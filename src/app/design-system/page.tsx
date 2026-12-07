import { CheckCircle2Icon, PackageIcon } from "lucide-react";
import { OrderStatusBadge, Stars } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const cell = "flex flex-col items-center justify-center gap-3 rounded-2xl bg-white p-6 shadow-[0_0_0_1px_rgba(12,17,30,0.07),0_1px_2px_rgba(12,17,30,0.08)]";

export default function Page() {
  return (
    <div data-slot="home" className="mx-auto grid min-h-[calc(100vh-16px)] w-full max-w-[1280px] auto-rows-fr grid-cols-2 gap-2 p-2 font-[family-name:var(--font-roboto)] lg:grid-cols-4">
      <div className={`${cell} items-stretch`}>
        <label className="text-sm font-medium" htmlFor="ds-name">Nama lengkap</label>
        <Input id="ds-name" placeholder="Budi Santoso" />
      </div>
      <div className={cell}>
        <Button size="lg">Lanjut →</Button>
      </div>
      <div className={`${cell} lg:col-span-1`}>
        <span className="rounded-md bg-ink-900 px-2 py-0.5 text-xs font-semibold text-white">Roboto 700</span>
        <p className="text-center text-sm">Pesanan dibayar <mark className="bg-brand-100">Kamis, 24 Des</mark></p>
      </div>
      <div className={cell}>
        <div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-medium text-success">
          <CheckCircle2Icon className="size-4" /> Produk ditambahkan
        </div>
      </div>

      <div className={`${cell} lg:row-span-2`}>
        <OrderStatusBadge status="diproses" />
        <OrderStatusBadge status="dibayar" />
        <OrderStatusBadge status="menunggu_pembayaran" />
        <OrderStatusBadge status="dibatalkan" />
        <OrderStatusBadge status="selesai" />
      </div>
      <div className="ds-page-gradient col-span-2 row-span-2 flex flex-col items-center justify-center rounded-2xl p-8 text-center font-[family-name:var(--font-docs)] shadow-[0_0_0_1px_rgba(12,17,30,0.07),0_1px_2px_rgba(12,17,30,0.08)]">
        <h1 className="font-[family-name:var(--font-docs)] text-[clamp(36px,5vw,64px)] leading-[1.05] font-semibold tracking-tight">
          Cadas Jaya Teknik
          <br />
          Design System
        </h1>
      </div>
      <div className={cell}>
        <Badge>Baru</Badge>
        <Badge variant="secondary">Tersedia</Badge>
        <Badge variant="destructive">Stok habis</Badge>
      </div>
      <div className={cell}>
        <Stars value={4} label="4 dari 5" />
        <p className="text-sm text-ds-muted">4,0 · 28 ulasan</p>
      </div>

      <div className={cell}>
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-100"><PackageIcon className="size-6 text-brand-600" /></span>
        <p className="text-sm font-medium">Keranjang kosong</p>
      </div>
      <div className={`${cell} lg:col-span-2 items-stretch`}>
        <div className="flex flex-col gap-2 rounded-xl p-4 shadow-[0_0_0_1px_rgba(12,17,30,0.1)]">
          <p className="text-3xl font-semibold">43 <span className="text-sm font-normal text-ds-muted">dari 48 pesanan selesai</span></p>
          <div className="h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full w-[90%] rounded-full bg-success" /></div>
        </div>
      </div>
      <div className={cell}>
        <Button variant="outline">Filter</Button>
        <Button variant="destructive">Hapus</Button>
      </div>
    </div>
  );
}
