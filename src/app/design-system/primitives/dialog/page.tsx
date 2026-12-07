import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Dialog"
      lede="A modal that asks for one decision."
      importLine='import { Dialog } from "@/components/ui/dialog"'
      examples={[
        {
          title: "Confirm",
          description: "Cancel on the left, the confirm on the right. Press the button to open it.",
          preview: (
            <Dialog>
              <DialogTrigger asChild><Button variant="outline">Hapus produk</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Hapus produk ini?</DialogTitle>
                  <DialogDescription>Produk akan hilang dari katalog. Tindakan ini tidak bisa dibatalkan.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
                  <Button variant="destructive">Hapus</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ),
          code: `<Dialog>
  <DialogTrigger asChild><Button variant="outline">Hapus produk</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Hapus produk ini?</DialogTitle>
      <DialogDescription>Tindakan ini tidak bisa dibatalkan.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
      <Button variant="destructive">Hapus</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
        },
      ]}
      whenToUse={["A decision that must be made before continuing: confirm a delete, cancel an order.", "A short form that does not deserve its own page."]}
      whenNotToUse={["Showing information → use an Alert or a page.", "A long form or list → use Sheet.", "A passing result → use a toast."]}
      doExample={{ title: "A verb on the confirm button", text: "\"Hapus\" says what happens. \"OK\" does not." }}
      dontExample={{ title: "A dialog on top of a dialog", text: "Stacked modals trap the user. Replace the content instead." }}
      sourcePath="src/components/ui/dialog.tsx"
      api={[
        { prop: "open · onOpenChange", type: "boolean · (open) => void", def: "–", description: "Controlled state. Omit both to let the trigger control it." },
        { prop: "showCloseButton", type: "boolean", def: "true", description: "On DialogContent. Shows the corner close icon." },
      ]}
    />
  );
}
