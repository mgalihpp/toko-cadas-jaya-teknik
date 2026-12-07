import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Tabs"
      lede="Switch between two to four views of the same thing."
      importLine='import { Tabs } from "@/components/ui/tabs"'
      examples={[
        {
          title: "Default",
          description: "A filled track around the active tab.",
          preview: (
            <Tabs defaultValue="semua" className="w-72">
              <TabsList>
                <TabsTrigger value="semua">Semua</TabsTrigger>
                <TabsTrigger value="proses">Diproses</TabsTrigger>
                <TabsTrigger value="selesai">Selesai</TabsTrigger>
              </TabsList>
              <TabsContent value="semua" className="pt-3 text-sm">Semua pesanan.</TabsContent>
              <TabsContent value="proses" className="pt-3 text-sm">Pesanan diproses.</TabsContent>
              <TabsContent value="selesai" className="pt-3 text-sm">Pesanan selesai.</TabsContent>
            </Tabs>
          ),
          code: `<Tabs defaultValue="semua">
  <TabsList>
    <TabsTrigger value="semua">Semua</TabsTrigger>
    <TabsTrigger value="proses">Diproses</TabsTrigger>
  </TabsList>
  <TabsContent value="semua">…</TabsContent>
  <TabsContent value="proses">…</TabsContent>
</Tabs>`,
        },
        {
          title: "Line",
          description: "variant=\"line\" for an underline style.",
          preview: (
            <Tabs defaultValue="a">
              <TabsList variant="line">
                <TabsTrigger value="a">Deskripsi</TabsTrigger>
                <TabsTrigger value="b">Ulasan</TabsTrigger>
              </TabsList>
            </Tabs>
          ),
          code: `<TabsList variant="line">…</TabsList>`,
        },
      ]}
      whenToUse={["Filtering one list by status.", "Splitting a detail page into Deskripsi and Ulasan."]}
      whenNotToUse={["Moving between pages → use links or the bottom bar.", "More than four views → Select."]}
      doExample={{ title: "Short one-word labels", text: "\"Semua\", \"Diproses\", \"Selesai\"." }}
      dontExample={{ title: "Tabs that change the URL", text: "If the view is a different page, use a route and links." }}
      sourcePath="src/components/ui/tabs.tsx"
      api={[
        { prop: "value · defaultValue", type: "string", def: "–", description: "Active tab." },
        { prop: "variant", type: '"default" | "line"', def: '"default"', description: "On TabsList." },
        { prop: "orientation", type: '"horizontal" | "vertical"', def: '"horizontal"', description: "Layout of the list." },
      ]}
    />
  );
}
