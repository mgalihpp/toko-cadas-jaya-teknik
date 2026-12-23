"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useDebouncedValue } from "./use-debounced-value";

export const STATUS_OPTIONS = [
  { value: "semua", label: "Semua status" },
  { value: "aktif", label: "Aktif" },
  { value: "nonaktif", label: "Nonaktif" },
  { value: "menipis", label: "Stok menipis" },
] as const;

export const CONDITION_OPTIONS = [
  { value: "semua", label: "Semua kondisi" },
  { value: "baru", label: "Baru" },
  { value: "bekas", label: "Bekas" },
] as const;

export type StatusFilter = (typeof STATUS_OPTIONS)[number]["value"];
export type ConditionFilter = (typeof CONDITION_OPTIONS)[number]["value"];

export const STATUS_INPUT = {
  semua: {},
  aktif: { isActive: true },
  nonaktif: { isActive: false },
  menipis: { lowStock: true },
} satisfies Record<StatusFilter, object>;

type Params = Partial<Record<"q" | "kategori" | "kondisi" | "status" | "page", string | number | null>>;

function setParams(updates: Params) {
  const next = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === "" || value === "semua" || (key === "page" && value === 1)) next.delete(key);
    else next.set(key, String(value));
  }
  const query = next.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

function pick<T extends string>(options: readonly { value: T }[], value: string | null): T {
  return options.find((option) => option.value === value)?.value ?? options[0].value;
}

/** Filter, kata kunci, dan halaman daftar produk. Semuanya tersimpan di URL. */
export function useProductFilters() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const categoryId = z.uuid().safeParse(params.get("kategori")).data;
  const page = z.coerce.number().int().min(1).catch(1).parse(params.get("page"));

  const [text, setText] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    setSyncedQ(q);
    if (q !== text.trim()) setText(q);
  }
  const debounced = useDebouncedValue(text);
  useEffect(() => {
    // Hanya tulis kalau pengguna sudah berhenti mengetik, supaya kata kunci dari top bar tidak tertimpa.
    if (debounced === text && debounced.trim() !== q) setParams({ q: debounced.trim(), page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- perubahan q dari luar sudah menyetel ulang text
  }, [debounced]);

  return {
    q,
    text,
    setText,
    categoryId,
    condition: pick(CONDITION_OPTIONS, params.get("kondisi")),
    status: pick(STATUS_OPTIONS, params.get("status")),
    page,
    setFilters: (updates: Omit<Params, "q" | "page">) => setParams({ ...updates, page: null }),
    setPage: (next: number) => setParams({ page: next }),
  };
}
