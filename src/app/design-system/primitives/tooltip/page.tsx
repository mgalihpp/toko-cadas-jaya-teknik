import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Tooltip"
      lede="A short hint on hover or focus."
      importLine='import { Tooltip } from "@/components/ui/tooltip"'
      examples={[
        {
          title: "On a button",
          description: "Hover or focus the button.",
          preview: (
            <Tooltip>
              <TooltipTrigger asChild><Button variant="outline">Stok</Button></TooltipTrigger>
              <TooltipContent>Jumlah barang di gudang</TooltipContent>
            </Tooltip>
          ),
          code: `<Tooltip>
  <TooltipTrigger asChild><Button variant="outline">Stok</Button></TooltipTrigger>
  <TooltipContent>Jumlah barang di gudang</TooltipContent>
</Tooltip>`,
        },
      ]}
      whenToUse={["Naming an icon-only button on desktop.", "Explaining an abbreviation."]}
      whenNotToUse={["Essential information → show it as text. Phones have no hover."]}
      doExample={{ title: "A few words", text: "Name the action: \"Tambah ke favorit\"." }}
      dontExample={{ title: "A paragraph in a tooltip", text: "Long text belongs on the page." }}
      sourcePath="src/components/ui/tooltip.tsx"
      api={[
        { prop: "side", type: '"top" | "right" | "bottom" | "left"', def: '"top"', description: "On TooltipContent." },
        { prop: "delayDuration", type: "number", def: "0", description: "On TooltipProvider (already set in the root layout)." },
      ]}
    />
  );
}
