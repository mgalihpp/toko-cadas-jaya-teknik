import { format, isValid, parse } from "date-fns";
import { id } from "date-fns/locale";

const ymd = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Tanggal hari ini menurut jam toko, berapa pun zona waktu perangkat pengelola. */
export function jakartaToday() {
  return parse(ymd.format(new Date()), "yyyy-MM-dd", new Date());
}

export function toYmd(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function parseYmd(value: string) {
  const date = parse(value, "yyyy-MM-dd", new Date());
  return isValid(date) ? date : undefined;
}

export function jakartaDayStart(value: string) {
  return new Date(`${value}T00:00:00+07:00`);
}

export function jakartaDayEnd(value: string) {
  return new Date(`${value}T23:59:59.999+07:00`);
}

export function rangeLabel(from: string, to: string) {
  const start = parseYmd(from);
  const end = parseYmd(to);
  const full = (date: Date) => format(date, "d MMM yyyy", { locale: id });
  if (!start && !end) return "Semua tanggal";
  if (!end) return `Sejak ${full(start!)}`;
  if (!start) return `Sampai ${full(end)}`;
  if (from === to) return full(start);
  if (from.slice(0, 7) === to.slice(0, 7)) return `${format(start, "d")} – ${full(end)}`;
  if (from.slice(0, 4) === to.slice(0, 4)) return `${format(start, "d MMM", { locale: id })} – ${full(end)}`;
  return `${full(start)} – ${full(end)}`;
}
