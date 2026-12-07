import { Separator } from "@/components/ui/separator";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Separator"
      lede="A thin line between groups of content."
      importLine='import { Separator } from "@/components/ui/separator"'
      examples={[
        {
          title: "Orientation",
          description: "Horizontal by default, vertical inside a row.",
          preview: (
            <div className="flex w-64 flex-col gap-3 text-sm">
              <span>Ringkasan</span>
              <Separator />
              <div className="flex h-5 items-center gap-3">
                <span>Produk</span>
                <Separator orientation="vertical" />
                <span>Ulasan</span>
              </div>
            </div>
          ),
          code: `<Separator />
<Separator orientation="vertical" />`,
        },
      ]}
      whenToUse={["Splitting a summary from a total, or items in a toolbar."]}
      whenNotToUse={["Spacing alone is enough → use gap."]}
      doExample={{ title: "Use sparingly", text: "One line per real group." }}
      dontExample={{ title: "A line between every row", text: "Use list spacing or a divide utility instead." }}
      sourcePath="src/components/ui/separator.tsx"
      api={[{ prop: "orientation", type: '"horizontal" | "vertical"', def: '"horizontal"', description: "Direction of the line." }]}
    />
  );
}
