import { DocPage, Section } from "../../_components/doc-ui";

const items = [
  ["Mobile first", "Every screen is designed for a 430px frame. Touch targets are at least 32px high."],
  ["Tokens, not hex", "Colors, radius and shadows come from CSS variables in globals.css. A raw hex in a component is a bug."],
  ["One primary per screen", "Exactly one blue button shows the next step. Everything else is secondary."],
  ["Status = color + icon", "Success, warning, error and info always pair a tone with an icon or word, never color alone."],
  ["Plain Indonesian", "Labels are short and direct: \"Tambah ke keranjang\", not \"Submit\"."],
  ["Reuse before building", "Check @/components/ui and @/components/shared first. Add a variant before adding a component."],
];

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Principles"]} title="Principles" lede="The rules behind every screen of Cadas Jaya Teknik.">
      <Section title="Six rules">
        <ol className="grid gap-4 sm:grid-cols-2">
          {items.map(([t, d], i) => (
            <li key={t} className="flex flex-col gap-1 rounded-2xl p-4 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
              <span className="text-sm font-semibold text-ds-muted">{String(i + 1).padStart(2, "0")}</span>
              <p className="font-semibold">{t}</p>
              <p className="text-ds-muted">{d}</p>
            </li>
          ))}
        </ol>
      </Section>
    </DocPage>
  );
}
