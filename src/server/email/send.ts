import "server-only";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

/**
 * Kirim email lewat Resend (https://resend.com) bila RESEND_API_KEY diisi.
 * Tanpa kunci (mis. saat pengembangan lokal), isi email dicetak ke log server.
 */
export async function sendEmail(message: EmailMessage) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(
      `[email] RESEND_API_KEY kosong, email tidak dikirim.\nKe: ${message.to}\nSubjek: ${message.subject}\n\n${message.text}`,
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Cadas Jaya Teknik <onboarding@resend.dev>",
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`[email] Gagal mengirim ke ${message.to}: ${response.status} ${detail}`);
  }
}
