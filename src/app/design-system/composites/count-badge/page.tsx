import { CountBadge } from "@/components/mobile/count-badge";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="CountBadge"
      lede="A yellow counter for the cart and notification icons."
      importLine='import { CountBadge } from "@/components/mobile/count-badge"'
      examples={[
        {
          title: "Counts",
          description: "Hidden at 0. Shows 99+ above 99.",
          preview: (
            <>
              <CountBadge count={0} />
              <CountBadge count={3} ringClass="border-white" />
              <CountBadge count={42} ringClass="border-white" />
              <CountBadge count={150} ringClass="border-white" />
            </>
          ),
          code: `<CountBadge count={3} />
<CountBadge count={150} />   // 99+
<CountBadge count={0} />     // renders nothing`,
        },
      ]}
      whenToUse={["Unread notifications, items in the cart, pending orders."]}
      whenNotToUse={["A status word → Badge.", "Order status → OrderStatusBadge."]}
      doExample={{ title: "Match the ring to the background", text: "Set ringClass to the color behind the icon so the badge looks cut out." }}
      dontExample={{ title: "A badge showing 0", text: "It renders nothing at 0, so do not add a placeholder." }}
      sourcePath="src/components/mobile/count-badge.tsx"
      api={[
        { prop: "count", type: "number", def: "–", description: "Value shown. 0 or less renders nothing." },
        { prop: "ringClass", type: "string", def: '"border-brand-700"', description: "Border color class around the badge." },
      ]}
    />
  );
}
