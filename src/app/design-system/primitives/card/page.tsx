import { Card } from "@/components/ui/card";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Card"
      lede="A surface that groups related content."
      importLine='import { Card } from "@/components/ui/card"'
      examples={[
        {
          title: "Sizes",
          description: "default uses 16px padding, sm uses 12px.",
          preview: (
            <>
              <Card className="w-56 px-4">
                <p className="font-bold">Obeng set presisi</p>
                <p className="text-ink-500">Rp 85.000</p>
              </Card>
              <Card size="sm" className="w-56 px-3">
                <p className="font-bold">Tang kombinasi</p>
                <p className="text-ink-500">Rp 62.000</p>
              </Card>
            </>
          ),
          code: `<Card className="px-4">…</Card>
<Card size="sm" className="px-3">…</Card>`,
        },
      ]}
      whenToUse={["Product, order and summary blocks that sit on the page background."]}
      whenNotToUse={["Wrapping a whole page.", "Nesting a card inside a card."]}
      doExample={{ title: "One card per object", text: "A product, an order or a review gets one card." }}
      dontExample={{ title: "Cards inside cards", text: "Use spacing and a Separator to group inside a card instead." }}
      sourcePath="src/components/ui/card.tsx"
      api={[
        { prop: "size", type: '"default" | "sm"', def: '"default"', description: "Sets the inner spacing token." },
      ]}
    />
  );
}
