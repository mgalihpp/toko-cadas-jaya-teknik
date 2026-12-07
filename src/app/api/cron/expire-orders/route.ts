import { expireOverdueOrders } from "@/server/services/orders";

/**
 * Job terjadwal: batalkan pesanan yang lewat batas bayar dan lepas stok terkuncinya.
 * Dipanggil oleh penjadwal (GitHub Actions, Vercel Cron, atau crontab server)
 * dengan header `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const result = await expireOverdueOrders();
  return Response.json(
    { ok: result.failed.length === 0, ...result },
    { status: result.failed.length === 0 ? 200 : 500 }
  );
}
