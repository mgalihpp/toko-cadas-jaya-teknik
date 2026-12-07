import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Button"
      lede="Starts an action. One blue primary per screen."
      importLine='import { Button } from "@/components/ui/button"'
      examples={[
        {
          title: "Variants",
          description: "Primary for the next step. Everything else is secondary, outline, ghost or destructive.",
          preview: (
            <>
              <Button size="lg"><PlusIcon /> Tambah produk</Button>
              <Button size="lg" variant="secondary">Batal</Button>
              <Button size="lg" variant="outline">Filter</Button>
              <Button size="lg" variant="ghost">Lewati</Button>
              <Button size="lg" variant="destructive">Hapus</Button>
              <Button size="lg" variant="link">Lihat detail</Button>
            </>
          ),
          code: `<Button>Tambah produk</Button>
<Button variant="secondary">Batal</Button>
<Button variant="outline">Filter</Button>
<Button variant="ghost">Lewati</Button>
<Button variant="destructive">Hapus</Button>
<Button variant="link">Lihat detail</Button>`,
        },
        {
          title: "Sizes",
          description: "Use default in forms. xs and sm only in dense rows and toolbars.",
          preview: (
            <>
              <Button size="xs">xs</Button>
              <Button size="sm">sm</Button>
              <Button>default</Button>
              <Button size="lg">lg</Button>
              <Button size="icon" aria-label="Tambah"><PlusIcon /></Button>
            </>
          ),
          code: `<Button size="xs">xs</Button>
<Button size="sm">sm</Button>
<Button>default</Button>
<Button size="lg">lg</Button>
<Button size="icon" aria-label="Tambah"><PlusIcon /></Button>`,
        },
        {
          title: "Disabled",
          description: "Disabled = 50 % opacity and no pointer events.",
          preview: (
            <>
              <Button disabled>Simpan</Button>
              <Button disabled variant="outline">Batal</Button>
            </>
          ),
          code: `<Button disabled>Simpan</Button>
<Button disabled variant="outline">Batal</Button>`,
        },
      ]}
      whenToUse={[
        'An action: submit, save, open a sheet ("Tambah ke keranjang", "Simpan", "Bayar").',
        "The confirm and cancel buttons in a Dialog or Sheet footer.",
      ]}
      whenNotToUse={[
        "Going to another page → use a Link styled as text or a list row.",
        "Icon only (close, bell, back) → Button with size=\"icon\" and an aria-label.",
        "Picking one of 2–4 values → ToggleGroup or Tabs.",
      ]}
      doExample={{ title: "One blue primary for the next step", text: "Make every other action secondary or outline so the user sees at once what to do." }}
      dontExample={{ title: "Two primaries on one screen", text: "Two primaries remove the hierarchy. Solid red is only for the final confirm inside a Dialog." }}
      sourcePath="src/components/ui/button.tsx"
      api={[
        { prop: "variant", type: '"default" | "secondary" | "outline" | "ghost" | "destructive" | "link"', def: '"default"', description: "Visual weight of the action." },
        { prop: "size", type: '"xs" | "sm" | "default" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"', def: '"default"', description: "Height and padding. icon-* are square." },
        { prop: "asChild", type: "boolean", def: "false", description: "Render the child element (for example a Next.js Link) with the button styles." },
      ]}
    />
  );
}
