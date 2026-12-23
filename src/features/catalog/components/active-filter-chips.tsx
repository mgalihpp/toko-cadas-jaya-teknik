import { XIcon } from "lucide-react";
import type { CatalogFilters } from "../schemas";
import type { CategoryWithCount } from "../types";

const decimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

function shortRupiah(value: number) {
  if (value >= 1_000_000) return `Rp${decimal.format(value / 1_000_000)} jt`;
  if (value >= 1_000) return `Rp${decimal.format(value / 1_000)} rb`;
  return `Rp${value}`;
}

function priceLabel({ minPrice, maxPrice }: CatalogFilters) {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${shortRupiah(minPrice)} – ${shortRupiah(maxPrice)}`;
  }
  if (minPrice !== undefined) return `Mulai ${shortRupiah(minPrice)}`;
  if (maxPrice !== undefined) return `Sampai ${shortRupiah(maxPrice)}`;
  return null;
}

/** Filter yang sedang aktif di atas daftar produk desktop. Klik untuk menghapusnya. */
export function ActiveFilterChips({
  filters,
  categories,
  onChange,
}: {
  filters: CatalogFilters;
  categories: CategoryWithCount[];
  onChange: (changes: Partial<CatalogFilters>) => void;
}) {
  const chips: { key: string; label: string; clear: Partial<CatalogFilters> }[] = [];
  if (filters.q) chips.push({ key: "q", label: `"${filters.q}"`, clear: { q: undefined } });
  if (filters.condition) {
    chips.push({
      key: "kondisi",
      label: filters.condition === "baru" ? "Baru" : "Bekas",
      clear: { condition: undefined },
    });
  }
  for (const slug of filters.categorySlugs ?? []) {
    const rest = filters.categorySlugs?.filter((s) => s !== slug);
    chips.push({
      key: `kategori-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      clear: { categorySlugs: rest?.length ? rest : undefined },
    });
  }
  const price = priceLabel(filters);
  if (price) chips.push({ key: "harga", label: price, clear: { minPrice: undefined, maxPrice: undefined } });

  if (chips.length === 0) return null;
  return (
    <ul aria-label="Filter aktif" className="mt-3.5 hidden flex-wrap items-center gap-2 lg:flex">
      {chips.map((chip) => (
        <li key={chip.key} className="flex max-w-full">
          <button
            type="button"
            aria-label={`Hapus filter ${chip.label}`}
            onClick={() => onChange(chip.clear)}
            className="inline-flex max-w-full items-center gap-1 rounded-[6px] bg-brand-100 px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-brand-700 hover:bg-brand-200"
          >
            <span className="truncate">{chip.label}</span>
            <XIcon className="size-3 shrink-0" strokeWidth={2.4} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
