import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditForm, ProductFormSkeleton } from "@/features/admin-products";

export const metadata: Metadata = { title: "Edit Produk | Admin Cadas Jaya Teknik" };

export default function AdminEditProductPage({ params }: PageProps<"/admin/produk/[id]">) {
  return (
    <Suspense fallback={<ProductFormSkeleton />}>
      {params.then(({ id }) => (
        <ProductEditForm id={id} />
      ))}
    </Suspense>
  );
}
