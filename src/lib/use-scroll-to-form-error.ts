"use client";

import { useCallback, useEffect, useState } from "react";

export const FORM_ERROR_ATTR = "data-form-error";

const FOCUSABLE = "input, textarea, select, button, [tabindex]";

function scrollToFirstFormError() {
  const target = document.querySelector<HTMLElement>(`[${FORM_ERROR_ATTR}]`);
  if (!target) return;
  const field = target.parentElement?.querySelector<HTMLElement>(FOCUSABLE);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (field ?? target).scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  field?.focus({ preventScroll: true });
}

/**
 * Panggil fungsi yang dikembalikan tepat setelah `setErrors(...)` saat submit gagal.
 * Setelah error tampil di DOM, halaman scroll ke error pertama (elemen bertanda
 * `data-form-error`) dan memfokuskan field-nya. Sengaja tidak bereaksi pada perubahan
 * `errors` supaya layar tidak loncat saat pengguna mengetik.
 */
export function useScrollToFormError() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (tick === 0) return;
    scrollToFirstFormError();
  }, [tick]);

  return useCallback(() => setTick((t) => t + 1), []);
}
