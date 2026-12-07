import { DocPage, Section } from "../../_components/doc-ui";

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Spacing & size"]} title="Spacing & size" lede="A 4px base. Page padding is 12px; gaps between blocks are 8–16px.">
      <Section title="Scale">
        <div className="flex flex-col gap-2 rounded-2xl p-5 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          {[1, 2, 3, 4, 6, 8, 12].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <code className="w-16 font-mono text-xs">spacing-{n}</code>
              <div className="h-3 rounded-sm bg-[#0c63a8]" style={{ width: n * 4 }} />
              <span className="text-xs text-ds-muted">{n * 4}px</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Control sizes">
        <div className="grid gap-3 sm:grid-cols-3">
          {[["Button default", "32px"], ["Button lg / icon-lg", "36px"], ["Input", "32px"]].map(([a, b]) => (
            <div key={a} className="rounded-2xl p-4 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
              <p className="font-semibold">{a}</p>
              <p className="font-mono text-sm text-ds-muted">h-{Number.parseInt(b) / 4} · {b}</p>
            </div>
          ))}
        </div>
      </Section>
    </DocPage>
  );
}
