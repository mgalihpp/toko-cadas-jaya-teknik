import { SwipeRow } from "@/components/mobile/swipe-row";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="SwipeRow"
      lede="A list row that reveals actions when swiped left."
      importLine='import { SwipeRow } from "@/components/mobile/swipe-row"'
      examples={[
        {
          title: "Delete action",
          description: "Touch only. On a phone, swipe the row left to reveal Hapus.",
          preview: (
            <SwipeRow
              className="w-full max-w-[430px] rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]"
              actionWidth={80}
              actions={<button type="button" className="flex-1 bg-error text-sm font-bold text-white">Hapus</button>}
            >
              <div className="p-4">
                <p className="font-bold text-ink-900">Obeng set presisi</p>
                <p className="text-sm text-ink-500">1 × Rp 85.000</p>
              </div>
            </SwipeRow>
          ),
          code: `<SwipeRow
  actionWidth={80}
  actions={<button className="flex-1 bg-error text-white">Hapus</button>}
>
  <div className="p-4">Obeng set presisi</div>
</SwipeRow>`,
        },
      ]}
      whenToUse={["Cart items and notifications that can be removed."]}
      whenNotToUse={["The only way to do an action → always give a visible button too.", "Desktop-first tables."]}
      doExample={{ title: "Match actionWidth to the actions", text: "Two 80px buttons need actionWidth={160}." }}
      dontExample={{ title: "Swipe as the only delete", text: "Users do not discover swipe on their own." }}
      sourcePath="src/components/mobile/swipe-row.tsx"
      api={[
        { prop: "actions", type: "ReactNode", def: "–", description: "Buttons shown behind the row." },
        { prop: "actionWidth", type: "number", def: "–", description: "Width in px of the revealed actions." },
      ]}
    />
  );
}
