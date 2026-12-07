import { Input } from "@/components/ui/input";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Input"
      lede="One line of text. Mark errors with aria-invalid."
      importLine='import { Input } from "@/components/ui/input"'
      examples={[
        {
          title: "States",
          description: "Default, filled, invalid and disabled.",
          preview: (
            <div className="flex w-full max-w-sm flex-col gap-3">
              <Input placeholder="Nama lengkap" />
              <Input defaultValue="Budi Santoso" />
              <Input aria-invalid defaultValue="08123" />
              <Input disabled placeholder="Nonaktif" />
            </div>
          ),
          code: `<Input placeholder="Nama lengkap" />
<Input defaultValue="Budi Santoso" />
<Input aria-invalid defaultValue="08123" />
<Input disabled placeholder="Nonaktif" />`,
        },
      ]}
      whenToUse={["Short free text: name, phone, address line, search."]}
      whenNotToUse={["Several lines → Textarea.", "A fixed list of options → Select or RadioGroup."]}
      doExample={{ title: "A visible label above the field", text: "Placeholders disappear while typing; the label stays." }}
      dontExample={{ title: "Placeholder as the only label", text: "Screen readers and returning users lose the meaning of the field." }}
      sourcePath="src/components/ui/input.tsx"
      api={[
        { prop: "type", type: "string", def: '"text"', description: "Any native input type." },
        { prop: "aria-invalid", type: "boolean", def: "false", description: "Shows the destructive border and ring." },
        { prop: "disabled", type: "boolean", def: "false", description: "Dims the field and blocks input." },
      ]}
    />
  );
}
