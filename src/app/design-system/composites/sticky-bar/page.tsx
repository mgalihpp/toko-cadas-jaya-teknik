import { MButton } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="StickyBar"
      lede="A bar pinned to the bottom edge that holds the main action."
      importLine='import { StickyBar } from "@/components/mobile/sticky-bar"'
      examples={[
        {
          title: "Total and action",
          description: "Shown here in the page flow. In the app it is fixed to the bottom of the 430px frame.",
          preview: (
            <div className="w-full max-w-[430px] overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]">
              <StickyBar className="static! mx-0 max-w-none">
                <div className="flex flex-1 flex-col">
                  <span className="text-xs text-ink-500">Total</span>
                  <span className="text-base font-bold text-ink-900">Rp 247.000</span>
                </div>
                <MButton>Checkout</MButton>
              </StickyBar>
            </div>
          ),
          code: `<StickyBar>
  <div className="flex flex-1 flex-col">
    <span className="text-xs text-ink-500">Total</span>
    <span className="text-base font-bold">Rp 247.000</span>
  </div>
  <MButton>Checkout</MButton>
</StickyBar>`,
        },
      ]}
      whenToUse={["Cart, product detail and checkout, where one action must stay in reach."]}
      whenNotToUse={["Screens with no main action → no bar.", "Navigation → BottomNav."]}
      doExample={{ title: "One action plus a number", text: "Total on the left, one primary button on the right." }}
      dontExample={{ title: "A bar with three buttons", text: "Move secondary actions into the page." }}
      sourcePath="src/components/mobile/sticky-bar.tsx"
      api={[{ prop: "className", type: "string", def: "–", description: "Extra classes. The bar is fixed, 76px high, max 430px wide." }]}
    />
  );
}
