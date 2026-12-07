import { DocPage, Section } from "../../_components/doc-ui";

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Layout"]} title="Layout" lede="One column, 430px wide, centered on desktop. Navigation sits at the bottom.">
      <Section title="App frame" description="The root layout wraps every route in max-w-[430px] with a soft side shadow. Page padding is 12px (px-3).">
        <div className="flex justify-center rounded-2xl bg-ds-page p-6 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <div className="flex h-72 w-48 flex-col justify-between rounded-2xl bg-[#f3f6f9] p-3 shadow-[0_0_40px_rgba(10,40,70,.12)]">
            <div className="h-6 rounded-md bg-white" />
            <div className="h-24 rounded-md bg-white" />
            <div className="h-8 rounded-md bg-white" />
          </div>
        </div>
      </Section>
      <Section title="Breakpoints" description="There is no desktop layout. Below 430px the frame fills the screen; above it the frame stays centered.">
        <code className="font-mono text-sm">max-w-[430px] · mx-auto · min-h-svh</code>
      </Section>
    </DocPage>
  );
}
