"use client";

import { usePathname } from "next/navigation";

/** Baris kategori hanya untuk halaman belanja: beranda, katalog, detail produk, keranjang. */
export function CategoryRowGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const show = pathname === "/" || pathname.startsWith("/produk") || pathname.startsWith("/keranjang");
  return show ? children : null;
}
