import { MButton } from "@/components/mobile/m-button";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="MButton"
      lede="The large touch button used in the store flows."
      importLine='import { MButton } from "@/components/mobile/m-button"'
      examples={[
        {
          title: "Variants",
          description: "Primary for the next step. Danger only to confirm a destructive action.",
          preview: (
            <>
              <MButton>Bayar sekarang</MButton>
              <MButton variant="secondary">Tambah ke keranjang</MButton>
              <MButton variant="outline">Lihat detail</MButton>
              <MButton variant="danger">Batalkan pesanan</MButton>
              <MButton variant="dangerOutline">Hapus</MButton>
              <MButton variant="success">Selesai</MButton>
            </>
          ),
          code: `<MButton>Bayar sekarang</MButton>
<MButton variant="secondary">Tambah ke keranjang</MButton>
<MButton variant="outline">Lihat detail</MButton>
<MButton variant="danger">Batalkan pesanan</MButton>`,
        },
        {
          title: "Sizes, loading, disabled",
          description: "md is 48px, lg is 50px, sm is 44px. Loading keeps the width and blocks clicks.",
          preview: (
            <>
              <MButton size="sm">sm</MButton>
              <MButton size="md">md</MButton>
              <MButton size="lg">lg</MButton>
              <MButton loading>Menyimpan</MButton>
              <MButton disabled>Nonaktif</MButton>
            </>
          ),
          code: `<MButton size="sm">sm</MButton>
<MButton loading>Menyimpan</MButton>
<MButton disabled>Nonaktif</MButton>`,
        },
      ]}
      whenToUse={["Main actions in customer screens, where the target must be at least 44px high."]}
      whenNotToUse={["Dense admin tables and toolbars → Button.", "A link to another page → MLink (same styles, renders an anchor)."]}
      doExample={{ title: "block on the final action", text: "Use block for Bayar and Simpan so the thumb reaches it." }}
      dontExample={{ title: "Two primary buttons side by side", text: "Make the second one secondary or outline." }}
      sourcePath="src/components/mobile/m-button.tsx"
      api={[
        { prop: "variant", type: '"primary" | "secondary" | "outline" | "danger" | "dangerOutline" | "success"', def: '"primary"', description: "Visual weight." },
        { prop: "size", type: '"sm" | "md" | "lg"', def: '"md"', description: "44, 48 or 50px high." },
        { prop: "block", type: "boolean", def: "false", description: "Full width." },
        { prop: "loading", type: "boolean", def: "false", description: "Shows a spinner and disables the button." },
      ]}
    />
  );
}
