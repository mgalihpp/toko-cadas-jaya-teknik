import { z } from "zod";

export const REVIEW_TEXT_MAX = 500;

export const RATING_LABEL: Record<number, string> = {
  1: "Sangat buruk",
  2: "Buruk",
  3: "Cukup",
  4: "Bagus",
  5: "Sangat bagus",
};

const RATING_ERROR = "Pilih rating 1 sampai 5 sebelum mengirim.";

export function commentTooLongMessage(length: number) {
  return `Komentar maksimal ${REVIEW_TEXT_MAX} karakter. Kurangi ${length - REVIEW_TEXT_MAX} karakter lagi.`;
}

export const reviewInput = z.object({
  orderItemId: z.uuid(),
  rating: z.number({ error: RATING_ERROR }).int(RATING_ERROR).min(1, RATING_ERROR).max(5, RATING_ERROR),
  comment: z
    .string()
    .max(REVIEW_TEXT_MAX, { error: (issue) => commentTooLongMessage(String(issue.input).length) })
    .optional()
    .transform((value) => value?.trim() || null),
});

export const replyInput = z.object({
  id: z.uuid(),
  reply: z
    .string()
    .trim()
    .min(1, "Tulis balasan terlebih dulu.")
    .max(REVIEW_TEXT_MAX, `Balasan maksimal ${REVIEW_TEXT_MAX} karakter.`),
});

export type ReviewInput = z.input<typeof reviewInput>;
