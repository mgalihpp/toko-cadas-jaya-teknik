import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderHistory, OrderHistorySkeleton } from "@/features/orders";

export const metadata: Metadata = { title: "Pesanan saya" };

export default function OrdersPage() {
  return (
    <Suspense fallback={<OrderHistorySkeleton />}>
      <OrderHistory />
    </Suspense>
  );
}
