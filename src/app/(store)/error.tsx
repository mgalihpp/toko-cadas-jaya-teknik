"use client";

import { LoadError } from "@/features/catalog/components/load-error";

/** Di dalam layout toko, supaya header dan footer desktop tetap ada saat halaman gagal. */
export default function StoreError({ retry }: { error: unknown; retry: () => void }) {
  return <LoadError title="Cadas Jaya Teknik" onRetry={retry} />;
}
