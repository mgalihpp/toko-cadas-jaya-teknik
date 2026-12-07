import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Select"
      lede="Pick one value from a list of five or more."
      importLine='import { Select } from "@/components/ui/select"'
      examples={[
        {
          title: "Default",
          description: "The menu opens below the trigger and closes on pick.",
          preview: (
            <Select defaultValue="terbaru">
              <SelectTrigger className="w-48"><SelectValue placeholder="Urutkan" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="terbaru">Terbaru</SelectItem>
                <SelectItem value="termurah">Harga terendah</SelectItem>
                <SelectItem value="termahal">Harga tertinggi</SelectItem>
              </SelectContent>
            </Select>
          ),
          code: `<Select defaultValue="terbaru">
  <SelectTrigger className="w-48"><SelectValue placeholder="Urutkan" /></SelectTrigger>
  <SelectContent>
    <SelectItem value="terbaru">Terbaru</SelectItem>
    <SelectItem value="termurah">Harga terendah</SelectItem>
    <SelectItem value="termahal">Harga tertinggi</SelectItem>
  </SelectContent>
</Select>`,
        },
        {
          title: "Small",
          description: "size=\"sm\" for dense toolbars.",
          preview: (
            <Select>
              <SelectTrigger size="sm" className="w-40"><SelectValue placeholder="Kategori" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="bor">Bor</SelectItem>
                <SelectItem value="gerinda">Gerinda</SelectItem>
              </SelectContent>
            </Select>
          ),
          code: `<SelectTrigger size="sm">…</SelectTrigger>`,
        },
      ]}
      whenToUse={["Sort order, category and other single choices with five or more options."]}
      whenNotToUse={["Two to four options → Tabs or RadioGroup.", "Free text → Input."]}
      doExample={{ title: "A placeholder that names the choice", text: "\"Urutkan\" or \"Kategori\", not \"Pilih\"." }}
      dontExample={{ title: "A select with two options", text: "Show both options at once so one tap is enough." }}
      sourcePath="src/components/ui/select.tsx"
      api={[
        { prop: "value · defaultValue", type: "string", def: "–", description: "Controlled or initial value." },
        { prop: "onValueChange", type: "(value: string) => void", def: "–", description: "Called when the user picks an item." },
        { prop: "size", type: '"sm" | "default"', def: '"default"', description: "On SelectTrigger." },
      ]}
    />
  );
}
