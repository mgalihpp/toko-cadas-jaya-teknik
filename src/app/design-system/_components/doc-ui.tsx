import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { BASE } from "./nav";

export function DocPage({
  crumbs,
  title,
  lede,
  children,
}: {
  crumbs: string[];
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-6 py-14 md:px-10">
      <article className="flex flex-col gap-12">
        <header className="flex flex-col gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-ds-muted">
            {crumbs.map((c, i) => (
              <span key={c} className="flex items-center gap-2">
                {i > 0 ? <ChevronRightIcon className="size-3" /> : null}
                <span className={cn(i === crumbs.length - 1 && "text-ds-fg")}>{c}</span>
              </span>
            ))}
          </nav>
          <div className="flex flex-col gap-1">
            <h1 className="font-[family-name:var(--font-docs)] text-[32px] leading-10 font-semibold tracking-[-0.5px]">{title}</h1>
            <p className="text-lg text-ds-muted">{lede}</p>
          </div>
        </header>
        {children}
      </article>
    </div>
  );
}

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-[family-name:var(--font-docs)] text-[22px] leading-7 font-semibold">{title}</h2>
      {description ? <p className="text-base text-ds-muted">{description}</p> : null}
      {children}
    </section>
  );
}

export function Swatch({
  token,
  value,
  utility,
  note,
  dark,
}: {
  token: string;
  value: string;
  utility: string;
  note: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl p-2.5 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
      <div
        className={cn("h-10 rounded-lg", dark ? "" : "shadow-[inset_0_0_0_1px_rgba(12,17,30,0.06)]")}
        style={{ background: value }}
      />
      <div className="flex flex-col gap-0.5 px-1 pb-1">
        <code className="font-mono text-xs font-medium">{token}</code>
        <code className="font-mono text-[11px] text-ds-muted">
          {value.toUpperCase()} · {utility}
        </code>
        <p className="text-xs text-ds-muted">{note}</p>
      </div>
    </div>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function PageLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={`${BASE}${href}`} className="underline underline-offset-2">
      {label}
    </Link>
  );
}

