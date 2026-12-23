import { XIcon } from "lucide-react";

/** Kata kunci pencarian yang sedang aktif di desktop, sekaligus tombol untuk menghapusnya. */
export function ActiveSearch({ q, onClear }: { q: string; onClear: () => void }) {
  if (!q) return null;
  return (
    <p className="hidden items-center gap-2.5 text-sm text-ink-500 lg:flex">
      <span className="min-w-0 truncate">
        Hasil pencarian untuk <span className="font-bold text-ink-900">&quot;{q}&quot;</span>
      </span>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[13px] font-bold text-brand-600 hover:bg-brand-100"
      >
        <XIcon className="size-4" strokeWidth={2} />
        Hapus pencarian
      </button>
    </p>
  );
}
