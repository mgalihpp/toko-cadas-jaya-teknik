import type { Metadata } from "next";
import { Suspense } from "react";
import { invoiceNumber } from "@/features/invoice";
import { OrderInvoice, OrderInvoiceSkeleton } from "@/features/orders";

/** Judul halaman juga jadi nama berkas saat invoice disimpan sebagai PDF. */
export async function generateMetadata(props: PageProps<"/pesanan/[kode]/invoice">): Promise<Metadata> {
  const { kode } = await props.params;
  return { title: invoiceNumber(decodeURIComponent(kode)) };
}

export default function OrderInvoicePage({ params }: PageProps<"/pesanan/[kode]/invoice">) {
  return (
    <Suspense fallback={<OrderInvoiceSkeleton />}>
      {params.then(({ kode }) => (
        <OrderInvoice code={decodeURIComponent(kode)} />
      ))}
    </Suspense>
  );
}
