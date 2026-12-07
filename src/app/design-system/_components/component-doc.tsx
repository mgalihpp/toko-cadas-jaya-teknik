"use client";

import { CheckIcon, CodeXmlIcon, CopyIcon, EyeIcon, RotateCwIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { DocPage, Section } from "./doc-ui";

export type Example = {
  title: string;
  description: string;
  preview: React.ReactNode;
  code: string;
};
export type ApiRow = { prop: string; type: string; def: string; description: string };

type Props = {
  group: "Primitives" | "Composites";
  title: string;
  lede: string;
  importLine: string;
  examples: Example[];
  whenToUse: string[];
  whenNotToUse: string[];
  doExample: { title: string; text: string };
  dontExample: { title: string; text: string };
  sourcePath: string;
  api: ApiRow[];
};

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: async () => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    },
  };
}

function CopyBtn({ text }: { text: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <button
      type="button"
      aria-label="Copy"
      onClick={copy}
      className="flex size-6 items-center justify-center rounded-full text-ds-muted hover:text-ds-fg"
    >
      {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
    </button>
  );
}

function CodeBox({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl bg-ds-page shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
      <div className="flex items-center justify-between px-3 pt-2">
        <span className="font-mono text-[11px] text-ds-muted">{label ?? "tsx"}</span>
        <CopyBtn text={code} />
      </div>
      <pre className="overflow-x-auto px-3 pt-1 pb-3 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Pills<T extends string>({
  items,
  value,
  onChange,
  big,
}: {
  items: readonly T[];
  value: T;
  onChange: (v: T) => void;
  big?: boolean;
}) {
  return (
    <div
      role="tablist"
      className={cn("flex w-fit gap-0.5 rounded-full bg-ds-pill p-[3px]", big ? "h-[42px]" : "h-8")}
    >
      {items.map((i) => (
        <button
          key={i}
          role="tab"
          type="button"
          aria-selected={value === i}
          onClick={() => onChange(i)}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-4 text-sm",
            big ? "font-semibold" : "px-3 font-medium text-ds-muted",
            value === i && "ds-pill-shadow bg-white text-ds-fg",
          )}
        >
          {i}
        </button>
      ))}
    </div>
  );
}

const PMS = ["bun", "npm", "pnpm"] as const;
const PM_CMD = {
  bun: "bunx --bun shadcn@latest add",
  npm: "npx shadcn@latest add",
  pnpm: "pnpm dlx shadcn@latest add",
};

export function ComponentDoc(p: Props) {
  const [tab, setTab] = useState<"Preview" | "Code">("Preview");
  const [run, setRun] = useState(0);
  const [inst, setInst] = useState<"CLI" | "Manual">("CLI");
  const [pm, setPm] = useState<(typeof PMS)[number]>("bun");
  const slug = p.title.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

  return (
    <DocPage crumbs={["Components", p.group, p.title]} title={p.title} lede={p.lede}>
      <div className="-mt-6 flex flex-col gap-6">
        <div className="flex h-10 w-fit max-w-full items-center gap-2 rounded-full bg-ds-pill pr-[7px] pl-4">
          <span className="truncate font-mono text-[13px]">
            <span className="text-ds-muted">$ </span>
            {p.importLine}
          </span>
          <CopyBtn text={p.importLine} />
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
          {tab === "Preview" ? (
            <button
              type="button"
              aria-label="Replay"
              onClick={() => setRun((r) => r + 1)}
              className="flex size-8 items-center justify-center rounded-full text-ds-muted hover:text-ds-fg"
            >
              <RotateCwIcon className="size-3.5" />
            </button>
          ) : null}
        </div>

        {tab === "Preview" ? (
          <div
            key={run}
            className="ds-page-gradient flex min-h-[480px] flex-col items-center justify-center gap-12 rounded-2xl px-6 py-14 font-[family-name:var(--font-roboto)] shadow-[0_0_0_1px_rgba(12,17,30,0.08)]"
          >
            {p.examples.map((e) => (
              <div key={e.title} className="flex w-full flex-col items-center gap-3">
                <div className="flex flex-col items-center gap-0.5 text-center">
                  <h3 className="font-[family-name:var(--font-docs)] text-sm font-semibold">{e.title}</h3>
                  <p className="text-sm text-ds-muted">{e.description}</p>
                </div>
                <div className="flex w-full flex-wrap items-center justify-center gap-3">{e.preview}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {p.examples.map((e) => (
              <div key={e.title} className="flex flex-col gap-2">
                <h3 className="font-[family-name:var(--font-docs)] text-sm font-semibold">{e.title}</h3>
                <CodeBox code={e.code} />
              </div>
            ))}
          </div>
        )}
      </div>

      <Section title="When to use">
        <ul className="list-disc space-y-1 pl-5 text-base">
          {p.whenToUse.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </Section>
      <Section title="When not to use">
        <ul className="list-disc space-y-1 pl-5 text-base">
          {p.whenNotToUse.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </Section>

      <Section title="Do and don't">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1 border-l-2 border-[#16a34a] pl-4">
            <span className="text-sm font-semibold text-[#167a3e]">Do</span>
            <p className="font-semibold">{p.doExample.title}</p>
            <p className="text-ds-muted">{p.doExample.text}</p>
          </div>
          <div className="flex flex-col gap-1 border-l-2 border-[#dc2626] pl-4">
            <span className="text-sm font-semibold text-[#991b1b]">Don&apos;t</span>
            <p className="font-semibold">{p.dontExample.title}</p>
            <p className="text-ds-muted">{p.dontExample.text}</p>
          </div>
        </div>
      </Section>

      <Section title="Installation">
        <p className="text-base text-ds-muted">
          {p.title} already lives in this project at <code className="font-mono text-sm">{p.sourcePath}</code>.
          To add another shadcn component, use the CLI (your project has a components.json), or copy the files by hand.
        </p>
        <div className="flex gap-4 border-b border-ds-line text-sm">
          {(["CLI", "Manual"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setInst(t)}
              className={cn(
                "-mb-px border-b-2 border-transparent pb-2 font-medium text-ds-muted",
                inst === t && "border-ds-fg text-ds-fg",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        {inst === "CLI" ? (
          <div className="flex flex-col gap-3">
            <Pills items={PMS} value={pm} onChange={setPm} />
            <CodeBox label="terminal" code={`${PM_CMD[pm]} ${slug}`} />
          </div>
        ) : (
          <CodeBox label="file" code={`Copy ${p.sourcePath}\nand keep its imports (cn, class-variance-authority).`} />
        )}
      </Section>

      <Section title="API">
        <code className="font-mono text-xs">{p.importLine}</code>
        <div className="overflow-x-auto rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="text-ds-muted">
                {["Prop", "Type", "Default", "Description"].map((h) => (
                  <th key={h} className="h-10 px-4 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.api.map((r) => (
                <tr key={r.prop} className="border-t border-ds-line align-top">
                  <td className="px-4 py-3">
                    <code className="rounded-md bg-ds-pill px-1.5 py-0.5 font-mono text-xs font-medium">{r.prop}</code>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{r.type}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.def}</td>
                  <td className="px-4 py-3">{r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </DocPage>
  );
}
