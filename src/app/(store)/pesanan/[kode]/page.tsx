import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail, OrderDetailSkeleton } from "@/features/orders";

export const metadata: Metadata = { title: "Detail Pesanan" };

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      {params.then(({ kode }) => (
        <OrderDetail code={decodeURIComponent(kode)} />
      ))}
    </Suspense>
  );
}
