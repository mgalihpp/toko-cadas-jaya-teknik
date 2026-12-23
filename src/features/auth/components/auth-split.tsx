import { WrenchIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductImage } from "@/features/catalog/components/product-image";
import { getLatestProducts } from "@/features/home/data";
import { cn } from "@/lib/utils";

const PANELS = {
  store: {
    from: "from-brand-700",
    title: "Belanja alat teknik tanpa tanya satu per satu",
    text: "Lihat harga, spesifikasi, kondisi, dan stok. Pesan dan pantau pesananmu dari satu akun.",
  },
  admin: {
    from: "from-brand-900",
    title: "Kelola produk, stok, dan pesanan di satu tempat",
    text: "Konfirmasi pembayaran, atur stok, dan lihat laporan penjualan Cadas Jaya Teknik.",
  },
} as const;

/** Di desktop: panel merek di kiri dan formulir di kanan. Di HP hanya `children`. */
export function AuthSplit({
  panel,
  photo = false,
  children,
}: {
  panel: keyof typeof PANELS;
  photo?: boolean;
  children: React.ReactNode;
}) {
  const { from, title, text } = PANELS[panel];
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {photo ? (
        <div className="relative hidden min-w-0 flex-1 overflow-hidden bg-ink-900 lg:block">
          <Image src="/images/login-technician.jpg" alt="" fill sizes="50vw" className="object-cover object-[58%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-9 text-white">
            <div className="mb-3 flex items-center gap-2.5">
              <Image src="/logo.svg" alt="" width={40} height={40} />
              <p className="text-2xl font-bold">Cadas Jaya Teknik</p>
            </div>
            <p className="text-sm text-white/85">Jual alat dan mesin teknik, baru maupun bekas.</p>
          </div>
        </div>
      ) : null}
      {!photo ? <div
        className={cn(
          "hidden min-w-0 flex-1 flex-col justify-between gap-10 bg-linear-160 to-brand-500 p-12 lg:flex xl:p-16",
          from,
        )}
      >
        <Link href="/" className="flex w-fit items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="-m-1.5 size-16" />
          <span className="flex flex-col gap-0.5">
            <span className="text-2xl leading-none font-bold text-white">Cadas Jaya</span>
            <span className="text-xs leading-[1.35] font-bold tracking-[3px] text-brand-300">TEKNIK</span>
          </span>
        </Link>
        <div className="flex flex-col gap-3.5">
          <p className="max-w-[520px] text-[38px] leading-[1.15] font-bold text-white xl:text-[44px]">{title}</p>
          <p className="max-w-[480px] text-[17px] leading-[1.35] text-[#CFE4F6]">{text}</p>
        </div>
        <Suspense fallback={<PhotoRow images={[]} />}>
          <LatestPhotos />
        </Suspense>
      </div> : null}
      <div className={cn("flex flex-1 flex-col lg:w-[clamp(484px,43.06vw,620px)] lg:flex-none lg:items-center lg:justify-center lg:bg-white lg:py-10", photo && "lg:w-1/2 lg:bg-ink-50")}>
        <div className="flex flex-1 flex-col lg:w-[420px] lg:flex-none lg:gap-4 lg:leading-[1.35]">{children}</div>
      </div>
    </div>
  );
}

async function LatestPhotos() {
  await connection();
  let images: string[] = [];
  try {
    images = (await getLatestProducts()).flatMap((product) => product.image ?? []).slice(0, 3);
  } catch (error) {
    // Foto cuma hiasan. Halaman masuk harus tetap jalan walau katalog gagal dimuat.
    console.error("Foto panel masuk gagal dimuat", error);
  }
  return <PhotoRow images={images} />;
}

function PhotoRow({ images }: { images: string[] }) {
  return (
    <div className="flex gap-3" aria-hidden>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="relative flex aspect-[150/110] max-w-[150px] flex-1 items-center justify-center overflow-hidden rounded-[14px] bg-linear-[145deg] from-[#DCEBF8] to-brand-200"
        >
          {images[index] ? (
            <ProductImage src={images[index]} alt="" className="absolute inset-0 size-full bg-transparent" />
          ) : (
            <WrenchIcon className="size-10 text-brand-600" strokeWidth={1.8} />
          )}
        </div>
      ))}
    </div>
  );
}
