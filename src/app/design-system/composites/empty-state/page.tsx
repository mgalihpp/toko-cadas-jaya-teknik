import { PackageIcon } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="EmptyState"
      lede="Explains why a list is empty and what to do next."
      importLine='import { EmptyState } from "@/components/shared"'
      examples={[
        {
          title: "With an action",
          description: "Icon, title, one sentence and one next step.",
          preview: (
            <EmptyState
              icon={PackageIcon}
              title="Keranjang kosong"
              description="Tambahkan produk dulu untuk mulai berbelanja."
              action={<Button>Lihat produk</Button>}
            />
          ),
          code: `<EmptyState
  icon={PackageIcon}
  title="Keranjang kosong"
  description="Tambahkan produk dulu untuk mulai berbelanja."
  action={<Button>Lihat produk</Button>}
/>`,
        },
      ]}
      whenToUse={["A list, cart or search result with no items."]}
      whenNotToUse={["A failed request → use ErrorState.", "A loading list → use Skeleton."]}
      doExample={{ title: "One clear next step", text: "Offer the single action that fills the list." }}
      dontExample={{ title: "Empty page with no text", text: "A blank area looks like a bug." }}
      sourcePath="src/components/shared/empty-state.tsx"
      api={[
        { prop: "title", type: "string", def: "–", description: "Short heading." },
        { prop: "description", type: "ReactNode", def: "–", description: "One supporting sentence." },
        { prop: "icon", type: "LucideIcon", def: "InboxIcon", description: "Icon in the round brand badge." },
        { prop: "action", type: "ReactNode", def: "–", description: "Buttons shown under the text." },
      ]}
    />
  );
}
