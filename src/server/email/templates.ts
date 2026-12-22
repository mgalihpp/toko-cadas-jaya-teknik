import type { EmailMessage } from "./send";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function resetPasswordEmail({
  to,
  name,
  url,
  expiresInMinutes,
}: {
  to: string;
  name: string;
  url: string;
  expiresInMinutes: number;
}): EmailMessage {
  const safeName = escapeHtml(name || "Pelanggan");
  const safeUrl = escapeHtml(url);
  return {
    to,
    subject: "Atur ulang kata sandi Cadas Jaya Teknik",
    text: [
      `Halo ${name || "Pelanggan"},`,
      "",
      "Kami menerima permintaan untuk mengatur ulang kata sandi akunmu di Cadas Jaya Teknik.",
      `Buka tautan ini untuk membuat kata sandi baru (berlaku ${expiresInMinutes} menit):`,
      url,
      "",
      "Kalau kamu tidak meminta ini, abaikan saja email ini. Kata sandimu tidak berubah.",
    ].join("\n"),
    html: `<!DOCTYPE html>
<html lang="id">
  <body style="margin:0;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;color:#0f1f2e">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;overflow:hidden">
          <tr><td style="background:#0a4f86;padding:20px 24px;color:#ffffff;font-size:18px;font-weight:bold">Cadas Jaya Teknik</td></tr>
          <tr><td style="padding:24px">
            <p style="margin:0 0 12px;font-size:15px">Halo ${safeName},</p>
            <p style="margin:0 0 20px;font-size:15px;line-height:1.5">Kami menerima permintaan untuk mengatur ulang kata sandi akunmu. Tekan tombol di bawah untuk membuat kata sandi baru.</p>
            <p style="margin:0 0 20px"><a href="${safeUrl}" style="display:inline-block;background:#0c63a8;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:10px">Atur ulang kata sandi</a></p>
            <p style="margin:0 0 8px;font-size:13px;color:#5b6b7a">Tautan berlaku ${expiresInMinutes} menit. Kalau tombol tidak bisa ditekan, salin tautan ini ke browser:</p>
            <p style="margin:0 0 20px;font-size:12px;word-break:break-all"><a href="${safeUrl}" style="color:#0c63a8">${safeUrl}</a></p>
            <p style="margin:0;font-size:13px;color:#5b6b7a">Kalau kamu tidak meminta ini, abaikan saja email ini. Kata sandimu tidak berubah.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`,
  };
}
