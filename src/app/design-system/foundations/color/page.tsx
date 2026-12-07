import { DocPage, Section, Swatch, Grid } from "../../_components/doc-ui";

const brand: [string, string, string][] = [
  ["brand-50", "#f2f8fd", "Tinted background."], ["brand-100", "#e3f0fb", "Soft fill, badges, icon wells."],
  ["brand-200", "#bbd9f2", "Borders on tinted areas."], ["brand-300", "#9acbf5", "Accents on dark."],
  ["brand-500", "#1677c8", "Focus ring, links on white."], ["brand-600", "#0c63a8", "Primary. The one blue button."],
  ["brand-700", "#0a4f86", "Pressed, text on soft fill."], ["brand-900", "#073a66", "Deep headings, dark surfaces."],
];
const ink: [string, string, string][] = [
  ["ink-50", "#f3f6f9", "App background, muted fill."], ["ink-100", "#e8edf2", "Page behind the frame."],
  ["ink-200", "#e1e7ed", "Default border."], ["ink-300", "#c9d3dc", "Input border."],
  ["ink-400", "#98a6b3", "Placeholder, disabled icon."], ["ink-500", "#5b6b7a", "Secondary text."],
  ["ink-600", "#41505e", "Body on tinted."], ["ink-700", "#2b3946", "Strong secondary."],
  ["ink-800", "#1d2a36", "Dark surface."], ["ink-900", "#14202b", "Titles and primary text."],
];
const status: [string, string, string][] = [
  ["success", "#167a4b", "Paid, done, in stock."], ["success-soft", "#e6f5ee", "Success background."],
  ["warning", "#8a5300", "Waiting, low stock."], ["warning-soft", "#fff4db", "Warning background."],
  ["error", "#c62e4a", "Cancelled, failed."], ["error-soft", "#fce8ec", "Error background."],
  ["info", "#0c63a8", "Neutral information."], ["info-soft", "#f2f8fd", "Info background."],
];

function Group({ items }: { items: [string, string, string][] }) {
  return (
    <Grid>
      {items.map(([n, v, note]) => (
        <Swatch key={n} token={"--color-" + n} value={v} utility={"bg-" + n} note={note} />
      ))}
    </Grid>
  );
}

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Color"]} title="Color" lede="Semantic tokens first. Components never use a raw hex.">
      <Section title="Brand & focus" description="One blue. brand-600 is --primary.">
        <Group items={brand} />
      </Section>
      <Section title="Surfaces & text" description="Neutral structure. The ink scale carries text, borders and backgrounds.">
        <Group items={ink} />
      </Section>
      <Section title="Status families" description="Pair the solid tone (text) with its -soft background.">
        <Group items={status} />
      </Section>
    </DocPage>
  );
}
