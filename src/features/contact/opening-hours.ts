import { hasDays, parseWeek, summarizeWeek } from "@/features/admin-settings/hours";

/** Ringkasan jam buka. Teks yang tidak menyebut hari tampil apa adanya. */
export function describeOpeningHours(text: string): { open: string; closed: string | null } | null {
  if (!text.trim()) return null;
  if (!hasDays(text)) return { open: text.trim(), closed: null };
  const { open, closed } = summarizeWeek(parseWeek(text));
  return { open, closed: closed ?? "Buka setiap hari" };
}
