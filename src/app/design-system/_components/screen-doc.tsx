"use client";

import { CodeXmlIcon, CopyIcon, EyeIcon, MaximizeIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { DocPage, Section } from "./doc-ui";

export type ScreenData = {
  title: string;
  lede: string;
  route: string;
  file: string;
  whenToUse: string[];
  whenNotToUse: string[];
  builtFrom: string[];
};

export function ScreenDoc({ s }: { s: ScreenData }) {
  const [tab, setTab] = useState<"Preview" | "Code">("Preview");
  const usage = `// ${s.file}\n// Route: ${s.route}\nexport { default } from "./page"`;

  return (
    <DocPage crumbs={["Screens", s.title]} title={s.title} lede={s.lede}>
      <div className="-mt-6 flex flex-col gap-6">
        <div className="flex h-10 w-fit max-w-full items-center gap-2 rounded-full bg-ds-pill pr-[7px] pl-4">
          <span className="truncate font-mono text-[13px]">
            <span className="text-ds-muted">$ </span>
            {s.file}
          </span>
          <button
            type="button"
            aria-label="Copy"
            onClick={() => navigator.clipboard.writeText(s.file)}
            className="flex size-6 items-center justify-center rounded-full text-ds-muted hover:text-ds-fg"
          >
            <CopyIcon className="size-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div role="tablist" className="flex h-[42px] w-fit rounded-full bg-ds-pill p-[3px]">
            {(["Preview", "Code"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-4 text-sm font-semibold",
                  tab === t ? "ds-pill-shadow bg-white" : "text-ds-muted",
                )}
              >
                {t === "Preview" ? <EyeIcon className="size-3.5" /> : <CodeXmlIcon className="size-3.5" />}
                {t}
              </button>
            ))}
          </div>
          <a
            href={s.route}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-sm text-ds-muted hover:text-ds-fg"
          >
            <MaximizeIcon className="size-3.5" />
            Buka layar penuh
          </a>
        </div>

        <div className="flex gap-2">
          <span className="ds-pill-shadow rounded-full bg-white px-3 py-1 text-sm font-medium">Default</span>
        </div>

        {tab === "Preview" ? (
          <div className="ds-page-gradient flex justify-center rounded-2xl px-6 py-10 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
            <iframe
              title={s.title}
              src={s.route}
              className="h-[760px] w-[430px] max-w-full rounded-2xl border-0 bg-white shadow-[0_0_0_1px_rgba(12,17,30,0.12),0_8px_30px_rgba(12,17,30,0.12)]"
            />
          </div>
        ) : (
          <pre className="overflow-x-auto rounded-xl bg-ds-page p-3 font-mono text-xs shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
            <code>{usage}</code>
          </pre>
        )}
      </div>

      <Section title="When to use">
        <ul className="list-disc space-y-1 pl-5">{s.whenToUse.map((t) => <li key={t}>{t}</li>)}</ul>
      </Section>
      <Section title="When not to use">
        <ul className="list-disc space-y-1 pl-5">{s.whenNotToUse.map((t) => <li key={t}>{t}</li>)}</ul>
      </Section>
      <Section title="Built from">
        <ul className="flex flex-wrap gap-2">
          {s.builtFrom.map((b) => (
            <li key={b} className="rounded-full bg-ds-pill px-3 py-1 text-sm font-medium">{b}</li>
          ))}
        </ul>
      </Section>
      <Section title="Usage" description="The screen is a Next.js route. Its page file is the source of truth.">
        <pre className="overflow-x-auto rounded-xl bg-ds-page p-3 font-mono text-xs shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <code>{usage}</code>
        </pre>
      </Section>
    </DocPage>
  );
}
