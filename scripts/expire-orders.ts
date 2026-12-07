// Jalankan langsung ke database tanpa lewat HTTP, mis. dari crontab server:
//   */10 * * * * cd /app && bun run cron:expire-orders
import { expireOverdueOrders } from "@/server/services/orders";

const result = await expireOverdueOrders();
console.log(
  `[expire-orders] diperiksa ${result.checked}, dibatalkan ${result.cancelled}, gagal ${result.failed.length}`
);
process.exit(result.failed.length === 0 ? 0 : 1);
