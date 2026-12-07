import { DocPage, Section } from "../../_components/doc-ui";

const scale = [
  ["Page title", "text-[17px] font-bold", "17 / 1.35 · 700"],
  ["Section title", "text-lg font-bold", "18 / 1.35 · 700"],
  ["Body", "text-sm", "14 · 400"],
  ["Caption", "text-xs text-ink-500", "12 · 400"],
  ["Status badge", "text-[11px] font-bold", "11 · 700"],
];

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Typography"]} title="Typography" lede="Roboto for everything, Geist Mono for code. Bold is for titles and emphasis.">
      <Section title="Scale">
        <div className="divide-y divide-ds-line rounded-2xl shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          {scale.map(([label, cls, spec]) => (
            <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 p-4">
              <span className={`font-[family-name:var(--font-roboto)] ${cls}`}>{label} — Obeng set presisi</span>
              <code className="font-mono text-xs text-ds-muted">{spec}</code>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Weights">
        <div className="flex flex-wrap gap-8 rounded-2xl p-6 font-[family-name:var(--font-roboto)] text-xl shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <span className="font-normal">Regular 400</span>
          <span className="font-medium">Medium 500</span>
          <span className="font-bold">Bold 700</span>
        </div>
      </Section>
    </DocPage>
  );
}
