"use client";

import { useEffect } from "react";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { readPage, useSearchParamState } from "./use-search-param-state";

/** Daftar admin bernomor halaman di desktop. Di HP tetap satu daftar panjang. */
export function usePagedParams(desktopPageSize: number) {
  const isDesktop = useIsDesktop();
  const { searchParams, setParams } = useSearchParamState();
  const page = isDesktop ? readPage(searchParams.get("page")) : 1;
  return { isDesktop, searchParams, setParams, page, pageSize: isDesktop ? desktopPageSize : 100 };
}

/** Halaman terakhir bisa kosong setelah isinya pindah status, jadi mundur ke halaman yang masih ada. */
export function useClampPage(
  page: number,
  pageCount: number | undefined,
  setPage: (page: number | null) => void,
) {
  useEffect(() => {
    if (pageCount !== undefined && page > pageCount) setPage(pageCount > 1 ? pageCount : null);
  });
}
