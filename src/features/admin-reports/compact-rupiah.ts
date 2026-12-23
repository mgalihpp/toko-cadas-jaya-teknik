export function compactRupiah(value: number) {
  const short = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  if (value >= 1_000_000_000) return `Rp${short(value / 1_000_000_000)} M`;
  if (value >= 1_000_000) return `Rp${short(value / 1_000_000)} jt`;
  if (value >= 1_000) return `Rp${Math.round(value / 1_000)} rb`;
  return `Rp${value}`;
}
