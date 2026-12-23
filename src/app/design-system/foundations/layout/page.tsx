import { DocPage, Section } from "../../_components/doc-ui";

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Layout"]} title="Layout" lede="Below 1024px: one column, 430px wide, navigation at the bottom. From 1024px (lg): full-width desktop layout with a top header for the store and a side bar for admin.">
      <Section title="App frame" description="The root layout wraps every route in max-w-[430px] with a soft side shadow. Page padding is 12px (px-3).">
        <div className="flex justify-center rounded-2xl bg-ds-page p-6 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <div className="flex h-72 w-48 flex-col justify-between rounded-2xl bg-[#f3f6f9] p-3 shadow-[0_0_40px_rgba(10,40,70,.12)]">
            <div className="h-6 rounded-md bg-white" />
            <div className="h-24 rounded-md bg-white" />
            <div className="h-8 rounded-md bg-white" />
          </div>
        </div>
      </Section>
      <Section title="Breakpoints" description="Below lg (1024px) the 430px frame stays centered and pages use their mobile headers. From lg the frame goes full width: the store gets StoreDesktopHeader and content capped at 1200px, admin gets a 248px sidebar and a 68px white top bar.">
        <code className="font-mono text-sm">max-w-[430px] · mx-auto · min-h-svh · lg:max-w-none · lg:max-w-[1200px] (store content)</code>
      </Section>
    </DocPage>
  );
}
