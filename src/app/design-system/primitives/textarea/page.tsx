import { Textarea } from "@/components/ui/textarea";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Textarea"
      lede="Several lines of text, such as a note or a review."
      importLine='import { Textarea } from "@/components/ui/textarea"'
      examples={[
        {
          title: "States",
          description: "Default, invalid and disabled.",
          preview: (
            <div className="flex w-full max-w-sm flex-col gap-3">
              <Textarea placeholder="Tulis ulasan Anda" />
              <Textarea aria-invalid defaultValue="Terlalu pendek" />
              <Textarea disabled placeholder="Nonaktif" />
            </div>
          ),
          code: `<Textarea placeholder="Tulis ulasan Anda" />
<Textarea aria-invalid />
<Textarea disabled />`,
        },
      ]}
      whenToUse={["Order notes, review text, address details."]}
      whenNotToUse={["One line → Input."]}
      doExample={{ title: "Show the limit", text: "Tell the user the maximum length next to the field." }}
      dontExample={{ title: "A textarea for a name", text: "Short values belong in Input." }}
      sourcePath="src/components/ui/textarea.tsx"
      api={[
        { prop: "rows", type: "number", def: "–", description: "Initial height in lines." },
        { prop: "aria-invalid", type: "boolean", def: "false", description: "Shows the destructive border." },
      ]}
    />
  );
}
