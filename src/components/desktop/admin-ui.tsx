import { SearchIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Area isi halaman admin di desktop: jarak 28px dari tepi, 20px antar bagian. */
export const adminContentClass = "lg:flex lg:flex-1 lg:flex-col lg:gap-5 lg:p-7";

/** Kotak putih standar desktop. Hanya kelas `lg:` supaya tampilan HP tidak ikut berubah. */
export const panelClass = "lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:p-5";

/** Tombol aksi di top bar admin, tinggi 42px. */
export const adminTopActionClass = "h-[42px] px-[18px] text-[15px]";

/** Kolom cari di baris atas daftar versi desktop, misalnya di halaman produk dan kategori. */
export function AdminListSearch({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange?: (text: string) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[10px] border-[1.5px] border-ink-200 bg-white px-3 focus-within:border-brand-600",
        className,
      )}
    >
      <SearchIcon className="size-[18px] shrink-0 text-ink-500" strokeWidth={2} aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        maxLength={100}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-500"
      />
    </label>
  );
}

const KPI_TONES = {
  green: { box: "bg-success-soft text-success", hint: "text-success" },
  blue: { box: "bg-brand-100 text-brand-600", hint: "text-brand-600" },
  yellow: { box: "bg-accent-yellow-soft text-warning", hint: "text-warning" },
  red: { box: "bg-error-soft text-error", hint: "text-error" },
} as const;

export type KpiTone = keyof typeof KPI_TONES;

/** Kartu angka ringkasan versi desktop. Induknya yang mengatur `hidden lg:flex`. */
export function KpiCard({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  tone: KpiTone;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
}) {
  const t = KPI_TONES[tone];
  return (
    <div className="flex min-w-0 flex-1 items-center gap-4 rounded-[12px] border border-ink-200 bg-white p-5">
      <span className={cn("flex size-[52px] shrink-0 items-center justify-center rounded-[14px]", t.box)}>
        <Icon className="size-7" strokeWidth={1.9} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 leading-[1.35]">
        <span className="text-[13px] font-medium text-ink-500">{label}</span>
        <span className="truncate text-[28px] font-bold text-ink-900">{value}</span>
        {hint ? <span className={cn("text-xs font-medium", t.hint)}>{hint}</span> : null}
      </span>
    </div>
  );
}

/**
 * Tabel admin desktop berbasis grid. `columns` adalah nilai grid-template-columns dari desain,
 * dipakai sama persis oleh kepala tabel dan semua baris.
 */
export function AdminTable({
  label,
  columns,
  head,
  children,
}: {
  label: string;
  columns: string;
  head: React.ReactNode[];
  children: React.ReactNode;
}) {
  return (
    <div
      role="table"
      aria-label={label}
      style={{ "--cols": columns } as React.CSSProperties}
      className="hidden overflow-hidden rounded-[12px] border border-ink-200 bg-white lg:block"
    >
      <div
        role="row"
        className="grid grid-cols-(--cols) items-center gap-4 border-b border-ink-200 bg-ink-50 px-5 py-3.5 text-xs leading-[1.35] font-bold tracking-[.4px] text-ink-500 uppercase"
      >
        {head.map((cell, i) => (
          <div role="columnheader" key={i} className="min-w-0">
            {cell}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

/** Satu baris AdminTable. Tiap anak langsung harus `AdminCell`. */
export function AdminRow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="row"
      className={cn(
        "grid grid-cols-(--cols) items-center gap-4 border-b border-ink-200 px-5 py-3.5 text-sm leading-[1.35] text-ink-900 last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

export function AdminCell({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="cell" className={cn("min-w-0", className)} {...props} />;
}
