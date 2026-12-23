import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail, OrderDetailSkeleton } from "@/features/orders";
import { ReviewForm, ReviewFormSkeleton } from "@/features/reviews";

export const metadata: Metadata = { title: "Tulis Ulasan | Cadas Jaya Teknik" };

export default function Page({ params }: { params: Promise<{ kode: string; itemId: string }> }) {
  return (
    <Suspense
      fallback={
        <>
          <div className="hidden lg:flex lg:flex-1 lg:flex-col">
            <OrderDetailSkeleton />
          </div>
          <ReviewFormSkeleton />
        </>
      }
    >
      {params.then(({ kode, itemId }) => (
        <>
          <div className="hidden lg:flex lg:flex-1 lg:flex-col">
            <OrderDetail code={decodeURIComponent(kode)} />
          </div>
          <ReviewForm code={decodeURIComponent(kode)} itemId={itemId} />
        </>
      ))}
    </Suspense>
  );
}
