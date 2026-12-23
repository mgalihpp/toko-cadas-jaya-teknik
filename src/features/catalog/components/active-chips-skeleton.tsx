"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { hasActiveFilters, parseCatalogSearchParams } from "../schemas";
import { ChipRowSkeleton } from "./skeletons";

function ActiveChips() {
  const params = useSearchParams();
  return hasActiveFilters(parseCatalogSearchParams(Object.fromEntries(params))) ? <ChipRowSkeleton /> : null;
}

/** Katalog yang dibuka dengan filter punya deretan filter aktif di atas produknya, jadi kerangkanya juga. */
export function ActiveChipsSkeleton() {
  return (
    <Suspense>
      <ActiveChips />
    </Suspense>
  );
}
