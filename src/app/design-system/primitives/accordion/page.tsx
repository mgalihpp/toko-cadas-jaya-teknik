import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Accordion"
      lede="Collapsible sections for long, optional content."
      importLine='import { Accordion } from "@/components/ui/accordion"'
      examples={[
        {
          title: "Single",
          description: "Only one section stays open.",
          preview: (
            <Accordion type="single" collapsible className="w-full max-w-sm">
              <AccordionItem value="a">
                <AccordionTrigger>Berapa lama pengiriman?</AccordionTrigger>
                <AccordionContent>Rata-rata 2–3 hari kerja.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="b">
                <AccordionTrigger>Bisa retur?</AccordionTrigger>
                <AccordionContent>Ya, dalam 7 hari dengan barang utuh.</AccordionContent>
              </AccordionItem>
            </Accordion>
          ),
          code: `<Accordion type="single" collapsible>
  <AccordionItem value="a">
    <AccordionTrigger>Berapa lama pengiriman?</AccordionTrigger>
    <AccordionContent>Rata-rata 2–3 hari kerja.</AccordionContent>
  </AccordionItem>
</Accordion>`,
        },
      ]}
      whenToUse={["FAQ, product specifications, policies."]}
      whenNotToUse={["Content everyone must read → show it open."]}
      doExample={{ title: "A question as the title", text: "The trigger tells what is inside." }}
      dontExample={{ title: "Nested accordions", text: "Flatten the content instead." }}
      sourcePath="src/components/ui/accordion.tsx"
      api={[
        { prop: "type", type: '"single" | "multiple"', def: "–", description: "One or many open at a time." },
        { prop: "collapsible", type: "boolean", def: "false", description: "With type=single, lets the open item close." },
      ]}
    />
  );
}
