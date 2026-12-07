import { Badge } from "@/components/ui/badge";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Badge"
      lede="A small label for a status or category."
      importLine='import { Badge } from "@/components/ui/badge"'
      examples={[
        {
          title: "Variants",
          description: "Pick the variant by meaning, not by color preference.",
          preview: (
            <>
              <Badge>Baru</Badge>
              <Badge variant="secondary">Tersedia</Badge>
              <Badge variant="outline">Kategori</Badge>
              <Badge variant="destructive">Stok habis</Badge>
              <Badge variant="ghost">Draf</Badge>
            </>
          ),
          code: `<Badge>Baru</Badge>
<Badge variant="secondary">Tersedia</Badge>
<Badge variant="outline">Kategori</Badge>
<Badge variant="destructive">Stok habis</Badge>
<Badge variant="ghost">Draf</Badge>`,
        },
      ]}
      whenToUse={["Product tags such as \"Baru\" or \"Stok habis\".", "A neutral category label on a card."]}
      whenNotToUse={["Order status → use OrderStatusBadge, it carries the icon and tone.", "A clickable action → use Button."]}
      doExample={{ title: "One short word", text: "Keep the label to one or two words so it never wraps." }}
      dontExample={{ title: "A sentence in a badge", text: "Long text belongs in a description line, not in a pill." }}
      sourcePath="src/components/ui/badge.tsx"
      api={[
        { prop: "variant", type: '"default" | "secondary" | "destructive" | "outline" | "ghost" | "link"', def: '"default"', description: "Color and emphasis." },
        { prop: "asChild", type: "boolean", def: "false", description: "Render the child element with the badge styles." },
      ]}
    />
  );
}
