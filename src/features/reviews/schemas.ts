import { z } from "zod";

export const REVIEW_TEXT_MAX = 500;

export const RATING_LABEL: Record<number, string> = {
  1: "Sangat buruk",
  2: "Buruk",
  3: "Cukup",
  4: "Bagus",
  5: "Sangat bagus",
};

const RATING_ERROR = "Pilih jumlah bintang 1 sampai 5 sebelum mengirim.";

export function commentTooLongMessage(length: number) {
  return `Komentar maksimal ${REVIEW_TEXT_MAX} karakter. Kurangi ${length - REVIEW_TEXT_MAX} karakter lagi.`;
}

export const REVIEW_PHOTO_MAX = 3;
export const REVIEW_PHOTO_MAX_MB = 2;

function isUploadThingUrl(value: string) {
  try {
    const { protocol, hostname } = new URL(value);
    return protocol === "https:" && (hostname === "utfs.io" || hostname.endsWith(".ufs.sh"));
  } catch {
    return false;
  }
}

export const reviewPhotoInput = z.object({
  url: z.url().refine(isUploadThingUrl, "Foto harus diunggah lewat tombol Tambah foto."),
  fileKey: z.string().min(1).max(200),
});

export type ReviewPhotoInput = z.infer<typeof reviewPhotoInput>;

export const reviewInput = z.object({
  orderItemId: z.uuid(),
  photos: z
    .array(reviewPhotoInput)
    .max(REVIEW_PHOTO_MAX, `Maksimal ${REVIEW_PHOTO_MAX} foto per ulasan.`)
    .default([]),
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
