import { slugify } from "@/lib/slug";

type Saved = { name: string; slug: string };

/**
 * Slug otomatis mengikuti nama. Slug yang pernah diatur sendiri (beda dari nama tersimpan)
 * dibiarkan supaya alamat katalognya tidak berubah tanpa diminta.
 */
export function autoSlug(name: string, saved?: Saved) {
  const trimmed = name.trim();
  if (saved && (trimmed === saved.name || slugify(saved.name) !== saved.slug)) return saved.slug;
  return trimmed ? slugify(trimmed) || "kategori" : "";
}

/** Nilai yang dikirim ke server. `undefined` berarti server yang membuat slug unik dari nama. */
export function slugToSubmit(typed: string | null, name: string, saved?: Saved) {
  const custom = typed === null ? "" : slugify(typed);
  if (custom) return custom;
  return saved && autoSlug(name, saved) === saved.slug ? saved.slug : undefined;
}

/** Rapikan saat mengetik tanpa membuang tanda hubung di ujung, supaya "mesin-" bisa dilanjutkan. */
export function cleanSlugTyping(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80);
}
