import { InfoIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Alert"
      lede="An inline message that stays on the page."
      importLine='import { Alert } from "@/components/ui/alert"'
      examples={[
        {
          title: "Variants",
          description: "Default for information, destructive for errors.",
          preview: (
            <div className="flex w-full max-w-md flex-col gap-3">
              <Alert>
                <InfoIcon />
                <AlertTitle>Pesanan diproses</AlertTitle>
                <AlertDescription>Kami akan menghubungi Anda untuk konfirmasi.</AlertDescription>
              </Alert>
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>Stok tidak cukup</AlertTitle>
                <AlertDescription>Kurangi jumlah atau pilih produk lain.</AlertDescription>
              </Alert>
            </div>
          ),
          code: `<Alert>
  <InfoIcon />
  <AlertTitle>Pesanan diproses</AlertTitle>
  <AlertDescription>Kami akan menghubungi Anda untuk konfirmasi.</AlertDescription>
</Alert>
<Alert variant="destructive">…</Alert>`,
        },
      ]}
      whenToUse={["A message tied to the page content that the user must read."]}
      whenNotToUse={["A result of an action → use a toast (Sonner).", "A blocking question → use AlertDialog."]}
      doExample={{ title: "Say what to do next", text: "A title plus one sentence with the fix." }}
      dontExample={{ title: "Error without a way out", text: "\"Terjadi kesalahan\" tells the user nothing." }}
      sourcePath="src/components/ui/alert.tsx"
      api={[
        { prop: "variant", type: '"default" | "destructive"', def: '"default"', description: "Tone of the message." },
      ]}
    />
  );
}
