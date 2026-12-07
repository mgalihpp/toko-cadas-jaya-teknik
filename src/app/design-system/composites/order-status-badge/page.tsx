import { OrderStatusBadge } from "@/components/shared";
import { ComponentDoc } from "../../_components/component-doc";

const statuses = ["menunggu_pembayaran", "menunggu_konfirmasi", "dibayar", "diproses", "selesai", "dibatalkan"] as const;

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="OrderStatusBadge"
      lede="The six order states, each with a tone and an icon."
      importLine='import { OrderStatusBadge } from "@/components/shared"'
      examples={[
        {
          title: "All statuses",
          description: "Warning while waiting, brand while processing, success when paid or done, error when cancelled.",
          preview: <>{statuses.map((s) => <OrderStatusBadge key={s} status={s} />)}</>,
          code: `<OrderStatusBadge status="menunggu_pembayaran" />
<OrderStatusBadge status="diproses" />
<OrderStatusBadge status="selesai" />
<OrderStatusBadge status="dibatalkan" />`,
        },
      ]}
      whenToUse={["Anywhere an order status is shown: list rows, order detail, admin tables."]}
      whenNotToUse={["Product or category labels → use Badge."]}
      doExample={{ title: "Use the shared label", text: "ORDER_STATUS_LABEL keeps the wording identical on every screen." }}
      dontExample={{ title: "Rebuild the pill by hand", text: "A local copy drifts from the real tones and icons." }}
      sourcePath="src/components/shared/order-status-badge.tsx"
      api={[
        { prop: "status", type: "OrderStatus", def: "–", description: "One of the six order statuses." },
        { prop: "className", type: "string", def: "–", description: "Extra classes for layout only." },
      ]}
    />
  );
}
