import { Switch } from "@/components/ui/switch";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Switch"
      lede="Turns a setting on or off immediately."
      importLine='import { Switch } from "@/components/ui/switch"'
      examples={[
        {
          title: "States",
          description: "Off, on, small and disabled.",
          preview: (
            <>
              <Switch aria-label="Mati" />
              <Switch defaultChecked aria-label="Nyala" />
              <Switch size="sm" defaultChecked aria-label="Kecil" />
              <Switch disabled aria-label="Nonaktif" />
            </>
          ),
          code: `<Switch aria-label="Notifikasi" />
<Switch defaultChecked />
<Switch size="sm" defaultChecked />
<Switch disabled />`,
        },
      ]}
      whenToUse={["A setting that applies at once: notifications, store open or closed."]}
      whenNotToUse={["A choice that needs a Save button → Checkbox.", "Picking between options → RadioGroup."]}
      doExample={{ title: "A label next to the switch", text: "Say what turns on: \"Terima notifikasi pesanan\"." }}
      dontExample={{ title: "A switch inside a form that needs Save", text: "The user expects the change to apply on tap." }}
      sourcePath="src/components/ui/switch.tsx"
      api={[
        { prop: "checked · defaultChecked", type: "boolean", def: "false", description: "Controlled or initial state." },
        { prop: "onCheckedChange", type: "(checked: boolean) => void", def: "–", description: "Called on toggle." },
        { prop: "size", type: '"sm" | "default"', def: '"default"', description: "Track size." },
      ]}
    />
  );
}
