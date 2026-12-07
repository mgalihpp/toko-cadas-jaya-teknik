import { Checkbox } from "@/components/ui/checkbox";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Checkbox"
      lede="Selects zero or more options, applied on Save."
      importLine='import { Checkbox } from "@/components/ui/checkbox"'
      examples={[
        {
          title: "States",
          description: "Unchecked, checked, invalid and disabled.",
          preview: (
            <>
              <Checkbox aria-label="Tidak dipilih" />
              <Checkbox defaultChecked aria-label="Dipilih" />
              <Checkbox aria-invalid aria-label="Salah" />
              <Checkbox disabled aria-label="Nonaktif" />
            </>
          ),
          code: `<Checkbox />
<Checkbox defaultChecked />
<Checkbox aria-invalid />
<Checkbox disabled />`,
        },
      ]}
      whenToUse={["Agree to terms, pick several filters, select rows in a list."]}
      whenNotToUse={["An instant on/off setting → Switch.", "Exactly one of several → RadioGroup."]}
      doExample={{ title: "A label the user can tap", text: "Wrap the box and its text in a label." }}
      dontExample={{ title: "A checkbox with no label", text: "Always set a visible label or aria-label." }}
      sourcePath="src/components/ui/checkbox.tsx"
      api={[
        { prop: "checked · defaultChecked", type: "boolean | \"indeterminate\"", def: "false", description: "Controlled or initial state." },
        { prop: "onCheckedChange", type: "(checked) => void", def: "–", description: "Called on toggle." },
      ]}
    />
  );
}
