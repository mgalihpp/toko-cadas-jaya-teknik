import { PageHeader } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="PageHeader"
      lede="Title, optional description and actions at the top of a screen."
      importLine='import { PageHeader } from "@/components/shared"'
      examples={[
        {
          title: "With actions",
          description: "Actions sit on the right and wrap on narrow screens.",
          preview: (
            <div className="w-full max-w-[430px] rounded-xl bg-white pb-3 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
              <PageHeader title="Pesanan" description="12 pesanan" actions={<Button size="sm">Filter</Button>} />
            </div>
          ),
          code: `<PageHeader
  title="Pesanan"
  description="12 pesanan"
  actions={<Button size="sm">Filter</Button>}
/>`,
        },
      ]}
      whenToUse={["The first block of a store or admin screen."]}
      whenNotToUse={["Inside a card or dialog → use that component's own title."]}
      doExample={{ title: "One h1 per screen", text: "PageHeader renders the only h1." }}
      dontExample={{ title: "Several actions with equal weight", text: "Keep at most one primary action in the header." }}
      sourcePath="src/components/shared/page-header.tsx"
      api={[
        { prop: "title", type: "string", def: "–", description: "The page h1." },
        { prop: "description", type: "ReactNode", def: "–", description: "Small supporting line." },
        { prop: "actions", type: "ReactNode", def: "–", description: "Buttons on the right." },
      ]}
    />
  );
}
