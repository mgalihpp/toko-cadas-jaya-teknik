import type { Metadata } from "next";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { TopBar } from "@/components/mobile/top-bar";

export const metadata: Metadata = { title: "Kebijakan privasi | Cadas Jaya Teknik" };

const SECTIONS = [
  {
    title: "Data yang kami simpan",
    body: "Nama, email, nomor telepon, alamat pengiriman, riwayat pesanan, dan bukti transfer yang kamu unggah. Kami hanya menyimpan data yang dibutuhkan untuk memproses pesananmu.",
  },
  {
    title: "Cara kami memakai data",
    body: "Data dipakai untuk membuat dan memantau pesanan, memeriksa pembayaran, serta menghubungimu bila ada kendala. Kami tidak menjual data pribadimu.",
  },
  {
    title: "Keamanan",
    body: "Kata sandi disimpan dalam bentuk terenkripsi. Hanya pemilik dan pengelola toko yang dapat melihat pesanan dan bukti transfer.",
  },
  {
    title: "Menghubungi kami",
    body: "Untuk meminta perubahan atau penghapusan data, hubungi toko lewat halaman Kontak dan lokasi.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Kebijakan privasi" backHref="/saya" cart={false} className="lg:hidden" />
      <DesktopBreadcrumb items={[{ label: "Kebijakan privasi" }]} />
      <h1 className="mb-4 hidden text-[26px] leading-[1.35] font-bold text-ink-900 lg:block">Kebijakan privasi</h1>
      <div className="flex flex-col gap-1.5 lg:grid lg:grid-cols-2 lg:gap-[18px]">
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-1.5 bg-white p-4 lg:gap-2 lg:rounded-[12px] lg:border lg:border-ink-200 lg:p-5">
            <h2 className="text-[15px] font-bold text-ink-900 lg:text-[17px]">{section.title}</h2>
            <p className="text-sm leading-normal text-ink-900">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
