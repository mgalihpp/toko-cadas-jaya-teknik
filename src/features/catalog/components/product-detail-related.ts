import { relatedProductsInput } from "../schemas";

/** HP menampilkan RELATED_LIMIT kartu, desktop satu baris berisi lima. */
export const DESKTOP_RELATED_LIMIT = 5;

export function productDetailRelatedInput(categorySlug: string) {
  return { ...relatedProductsInput(categorySlug), pageSize: DESKTOP_RELATED_LIMIT + 1 };
}
