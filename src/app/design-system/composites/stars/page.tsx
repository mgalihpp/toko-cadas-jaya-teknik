import { Stars } from "@/components/shared";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="Stars"
      lede="A read-only five-star rating."
      importLine='import { Stars } from "@/components/shared"'
      examples={[
        {
          title: "Values",
          description: "The value is rounded to the nearest whole star.",
          preview: (
            <>
              <Stars value={5} label="5 dari 5" />
              <Stars value={3.4} label="3,4 dari 5" />
              <Stars value={1} label="1 dari 5" />
            </>
          ),
          code: `<Stars value={5} label="5 dari 5" />
<Stars value={3.4} label="3,4 dari 5" />`,
        },
      ]}
      whenToUse={["Showing an average or a single review rating."]}
      whenNotToUse={["Letting the user pick a rating → build an input; Stars is display only."]}
      doExample={{ title: "Always pass a label", text: "The label is the accessible name, for example \"4 dari 5\"." }}
      dontExample={{ title: "Stars with no number nearby", text: "Show the average next to the stars so the exact value is clear." }}
      sourcePath="src/components/shared/stars.tsx"
      api={[
        { prop: "value", type: "number", def: "–", description: "Rating from 0 to 5." },
        { prop: "label", type: "string", def: "–", description: "Accessible name read by screen readers." },
      ]}
    />
  );
}
