/** Ubah nomor lokal (08xx, +62 8xx) ke format internasional tanpa tanda plus untuk wa.me. */
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

/** Tautan chat WhatsApp dengan pesan awal, atau null bila nomor kosong. */
export function whatsAppLink(phone: string | null | undefined, message: string) {
  const number = phone ? toWhatsAppNumber(phone) : "";
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
