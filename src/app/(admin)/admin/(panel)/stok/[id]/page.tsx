import type { Metadata } from "next";
import { Suspense } from "react";
import { StockList, StockListSkeleton } from "@/features/admin-stock";

export const metadata: Metadata = { title: "Atur Stok | Admin Cadas Jaya Teknik" };

export default function AdminAdjustStockPage({ params }: PageProps<"/admin/stok/[id]">) {
  return (
    <Suspense fallback={<StockListSkeleton />}>
      {params.then(({ id }) => (
        <StockList adjustId={id} />
      ))}
    </Suspense>
  );
}
