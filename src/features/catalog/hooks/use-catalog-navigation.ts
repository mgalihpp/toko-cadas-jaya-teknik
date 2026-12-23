"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { catalogHref, type CatalogFilters } from "../schemas";

export function useCatalogNavigation(filters: CatalogFilters) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Klik beruntun harus menumpuk di atas pilihan terakhir, bukan di atas URL yang belum berubah.
  const [current, setCurrent] = useOptimistic(filters);

  function update(changes: Partial<CatalogFilters>, options?: { keepPage?: boolean }) {
    const next: CatalogFilters = {
      ...current,
      ...changes,
      page: options?.keepPage ? (changes.page ?? current.page) : 1,
    };
    startTransition(() => {
      setCurrent(next);
      router.push(catalogHref(next), { scroll: false });
    });
  }

  function reset() {
    startTransition(() => {
      setCurrent({ sort: "terbaru", page: 1 });
      router.push("/produk", { scroll: false });
    });
  }

  return { current, update, reset, isPending };
}
