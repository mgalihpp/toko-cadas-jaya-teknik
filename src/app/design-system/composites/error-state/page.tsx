import { ErrorStateDemo } from "../../_components/error-state-demo";
import { MButton } from "@/components/mobile/m-button";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Composites"
      title="ErrorState"
      lede="Explains a failed load and offers a retry."
      importLine='import { ErrorState } from "@/components/shared"'
      examples={[
        {
          title: "Default",
          description: "Connection lost. The retry button re-runs the request.",
          preview: <ErrorStateDemo className="py-8" />,
          code: `<ErrorState onRetry={refetch} />`,
        },
        {
          title: "Custom text and secondary action",
          description: "Change the title and description, and add a second way out.",
          preview: (
            <ErrorStateDemo
              className="py-8"
              title="Pesanan tidak ditemukan"
              description="Kode pesanan mungkin salah atau sudah dihapus."
              secondary={<MButton variant="outline" size="sm">Ke daftar pesanan</MButton>}
            />
          ),
          code: `<ErrorState
  title="Pesanan tidak ditemukan"
  description="Kode pesanan mungkin salah atau sudah dihapus."
  onRetry={refetch}
  secondary={<MButton variant="outline" size="sm">Ke daftar pesanan</MButton>}
/>`,
        },
      ]}
      whenToUse={["A request failed and the user can try again.", "A record is missing and there is a clear place to go next."]}
      whenNotToUse={["A list that is simply empty → EmptyState.", "A field error → show it under the Input."]}
      doExample={{ title: "Say what happened and what to do", text: "A title, one sentence and a retry button." }}
      dontExample={{ title: "A raw error message", text: "Never show stack traces or status codes to customers." }}
      sourcePath="src/components/shared/error-state.tsx"
      api={[
        { prop: "title", type: "string", def: '"Koneksi terputus"', description: "Short heading." },
        { prop: "description", type: "ReactNode", def: "network hint", description: "One supporting sentence." },
        { prop: "onRetry", type: "() => void", def: "–", description: "Shows the retry button when set." },
        { prop: "secondary", type: "ReactNode", def: "–", description: "An extra action under the retry button." },
      ]}
    />
  );
}
