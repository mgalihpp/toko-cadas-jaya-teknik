import { BellIcon } from "lucide-react";
import { TopBar } from "@/components/mobile/top-bar";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="TopBar"
      lede="The sticky header of a store screen: back, title and shortcuts."
      importLine='import { TopBar } from "@/components/mobile/top-bar"'
      examples={[
        {
          title: "Variants",
          description: "With back, without back, and with a custom right action.",
          preview: (
            <div className="flex w-full max-w-[430px] flex-col gap-3">
              <div className="overflow-hidden rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]"><TopBar title="Katalog produk" cart={false} /></div>
              <div className="overflow-hidden rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]"><TopBar title="Beranda" hideBack cart={false} /></div>
              <div className="overflow-hidden rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]">
                <TopBar title="Notifikasi" cart={false} right={<BellIcon className="mr-3 size-5 text-brand-700" />} />
              </div>
            </div>
          ),
          code: `<TopBar title="Katalog produk" />
<TopBar title="Beranda" hideBack />
<TopBar title="Notifikasi" right={<BellIcon />} cart={false} />`,
        },
      ]}
      whenToUse={["Every customer screen except the full-bleed home hero."]}
      whenNotToUse={["Admin screens → AdminShell's own header.", "Page title inside content → PageHeader."]}
      doExample={{ title: "A short title", text: "It truncates, but aim for one or two words." }}
      dontExample={{ title: "Two headers", text: "Use TopBar or PageHeader on a screen, not both." }}
      sourcePath="src/components/mobile/top-bar.tsx"
      api={[
        { prop: "title", type: "ReactNode", def: "–", description: "Screen title (the page h1)." },
        { prop: "backHref", type: "string", def: "history back", description: "Where the back button goes." },
        { prop: "hideBack", type: "boolean", def: "false", description: "Hides the back button." },
        { prop: "cart", type: "boolean", def: "true", description: "Shows the cart button with its count." },
        { prop: "right", type: "ReactNode", def: "–", description: "Extra actions before the cart." },
      ]}
    />
  );
}
