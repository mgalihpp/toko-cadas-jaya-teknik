import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Sheet"
      lede="A panel that slides in from an edge for longer tasks."
      importLine='import { Sheet } from "@/components/ui/sheet"'
      examples={[
        {
          title: "Sides",
          description: "bottom on phones, right for filters. Press a button to open it.",
          preview: (
            <>
              {(["bottom", "right"] as const).map((side) => (
                <Sheet key={side}>
                  <SheetTrigger asChild><Button variant="outline">Buka {side}</Button></SheetTrigger>
                  <SheetContent side={side}>
                    <SheetHeader>
                      <SheetTitle>Filter produk</SheetTitle>
                      <SheetDescription>Pilih kategori dan rentang harga.</SheetDescription>
                    </SheetHeader>
                    <SheetFooter>
                      <SheetClose asChild><Button>Terapkan</Button></SheetClose>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>
              ))}
            </>
          ),
          code: `<Sheet>
  <SheetTrigger asChild><Button variant="outline">Buka bottom</Button></SheetTrigger>
  <SheetContent side="bottom">
    <SheetHeader>
      <SheetTitle>Filter produk</SheetTitle>
      <SheetDescription>Pilih kategori dan rentang harga.</SheetDescription>
    </SheetHeader>
    <SheetFooter><SheetClose asChild><Button>Terapkan</Button></SheetClose></SheetFooter>
  </SheetContent>
</Sheet>`,
        },
      ]}
      whenToUse={["Filters, sort options and short forms on a phone.", "Anything longer than a Dialog allows."]}
      whenNotToUse={["A yes/no question → Dialog.", "Main navigation → the bottom tab bar."]}
      doExample={{ title: "A primary action in the footer", text: "Keep Terapkan or Simpan pinned at the bottom of the sheet." }}
      dontExample={{ title: "A full page inside a sheet", text: "If it needs scrolling through several steps, make it a route." }}
      sourcePath="src/components/ui/sheet.tsx"
      api={[
        { prop: "side", type: '"top" | "right" | "bottom" | "left"', def: '"right"', description: "On SheetContent. Edge the panel slides from." },
        { prop: "showCloseButton", type: "boolean", def: "true", description: "On SheetContent. Shows the corner close icon." },
      ]}
    />
  );
}
