import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewForm } from "@/features/reviews";

export const metadata: Metadata = { title: "Tulis Ulasan | Cadas Jaya Teknik" };

export default function Page({ params }: { params: Promise<{ kode: string; itemId: string }> }) {
  return (
    <Suspense>
      {params.then(({ kode, itemId }) => (
        <ReviewForm code={decodeURIComponent(kode)} itemId={itemId} />
      ))}
    </Suspense>
  );
}
