import { DocPage, Section } from "../../_components/doc-ui";

const radii = [["sm", "6px"], ["md", "8px"], ["lg", "10px"], ["xl", "16px"], ["2xl", "20px"], ["3xl", "24px"], ["4xl", "32px"]];

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Radius"]} title="Radius" lede="Base radius is 10px (--radius). Buttons use lg, cards use xl, badges are fully round.">
      <Section title="Scale">
        <div className="flex flex-wrap gap-5">
          {radii.map(([n, v]) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <div className="size-20 border-2 border-[#1677c8] bg-[#e3f0fb]" style={{ borderRadius: v }} />
              <code className="font-mono text-xs">rounded-{n}</code>
              <span className="text-xs text-ds-muted">{v}</span>
            </div>
          ))}
        </div>
      </Section>
    </DocPage>
  );
}
