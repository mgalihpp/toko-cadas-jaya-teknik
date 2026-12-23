import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrderInvoice, AdminOrderInvoiceSkeleton } from "@/features/admin-orders";
import { invoiceNumber } from "@/features/invoice";

/** Judul halaman juga jadi nama berkas saat invoice disimpan sebagai PDF. */
export async function generateMetadata(props: PageProps<"/admin/pesanan/[kode]/invoice">): Promise<Metadata> {
  const { kode } = await props.params;
  return { title: invoiceNumber(decodeURIComponent(kode)) };
}

export default function AdminOrderInvoicePage({ params }: PageProps<"/admin/pesanan/[kode]/invoice">) {
  return (
    <Suspense fallback={<AdminOrderInvoiceSkeleton />}>
      {params.then(({ kode }) => (
        <AdminOrderInvoice code={decodeURIComponent(kode)} />
      ))}
    </Suspense>
  );
}
