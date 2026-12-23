import { CheckIcon, ClockIcon, HeartIcon, PackageIcon, SearchIcon, ShoppingCartIcon, StarIcon, UserIcon } from "lucide-react";
import { CategoryGlyph } from "@/components/shared/category-glyph";
import { CATEGORY_ICON_KEYS } from "@/lib/category-icon-keys";
import { CATEGORY_ICON_LABELS } from "@/lib/category-icons";
import { DocPage, Section } from "../../_components/doc-ui";

const icons = [
  ["ShoppingCartIcon", ShoppingCartIcon], ["SearchIcon", SearchIcon], ["HeartIcon", HeartIcon], ["UserIcon", UserIcon],
  ["PackageIcon", PackageIcon], ["ClockIcon", ClockIcon], ["CheckIcon", CheckIcon], ["StarIcon", StarIcon],
] as const;

export default function Page() {
  return (
    <DocPage crumbs={["Foundations", "Iconography"]} title="Iconography" lede="lucide-react, outline style. 16px in controls, 20–24px in navigation. Categories use their own drawn set.">
      <Section title="Common icons">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {icons.map(([n, I]) => (
            <div key={n} className="flex flex-col items-center gap-2 rounded-2xl p-4 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
              <I className="size-6" />
              <code className="font-mono text-[11px] text-ds-muted">{n}</code>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Category icons">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {(["all", ...CATEGORY_ICON_KEYS, "more"] as const).map((name) => (
            <div key={name} className="flex flex-col items-center gap-2">
              <span className="flex size-[68px] items-center justify-center rounded-2xl bg-brand-100">
                <CategoryGlyph name={name} className="size-11 text-brand-600" />
              </span>
              <span className="text-xs text-ds-muted">
                {name === "all" ? "Semua" : name === "more" ? "Lainnya" : CATEGORY_ICON_LABELS[name]}
              </span>
            </div>
          ))}
        </div>
      </Section>
    </DocPage>
  );
}
