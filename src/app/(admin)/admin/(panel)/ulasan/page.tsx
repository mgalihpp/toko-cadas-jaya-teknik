import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewModeration } from "@/features/admin-reviews";

export const metadata: Metadata = { title: "Ulasan | Admin Cadas Jaya Teknik" };

export default function AdminReviewsPage() {
  return (
    <Suspense>
      <ReviewModeration />
    </Suspense>
  );
}
