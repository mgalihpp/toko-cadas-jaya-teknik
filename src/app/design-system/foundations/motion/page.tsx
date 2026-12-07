import { DocPage, Section } from "../../_components/doc-ui";

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Motion & focus"]} title="Motion & focus" lede="Short, quiet transitions. A visible ring on every focusable control.">
      <Section title="Focus ring" description="focus-visible adds a 3px ring at 50% of --ring (brand-500) and a ring-colored border.">
        <div className="flex flex-wrap gap-3 rounded-2xl p-6 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <button type="button" className="h-8 rounded-lg bg-[#0c63a8] px-3 text-sm font-medium text-white outline-none ring-[3px] ring-[#1677c8]/50">Focused</button>
          <button type="button" className="h-8 rounded-lg border border-ds-line px-3 text-sm font-medium">Not focused</button>
        </div>
      </Section>
      <Section title="Motion" description="Buttons press down 1px (translate-y-px). Skeletons shimmer (cjt-shimmer 1.3s). Everything respects prefers-reduced-motion.">
        <div className="cjt-skeleton h-10 w-full max-w-sm rounded-lg" />
      </Section>
    </DocPage>
  );
}
