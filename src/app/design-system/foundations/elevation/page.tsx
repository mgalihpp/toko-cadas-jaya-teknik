import { DocPage, Section } from "../../_components/doc-ui";

const levels = [
  ["Ring", "ring-1 ring-foreground/10", "Cards and panels. A hairline, not a shadow.", "0 0 0 1px rgba(20,32,43,.1)"],
  ["App frame", "shadow-[0_0_40px_rgba(10,40,70,.12)]", "The 430px frame on desktop.", "0 0 40px rgba(10,40,70,.12)"],
  ["Overlay", "shadow-md", "Popovers, menus and sheets.", "0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)"],
];

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Elevation"]} title="Elevation" lede="Hairlines first. Real shadows only for the app frame and overlays.">
      <Section title="Levels">
        <div className="grid gap-4 sm:grid-cols-3">
          {levels.map(([n, cls, d, sh]) => (
            <div key={n} className="flex flex-col gap-3">
              <div className="flex h-28 items-center justify-center rounded-2xl bg-white text-sm font-medium" style={{ boxShadow: sh }}>{n}</div>
              <code className="font-mono text-xs">{cls}</code>
              <p className="text-sm text-ds-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
    </DocPage>
  );
}
