import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

/** Jejak halaman toko, hanya di desktop. "Beranda" selalu ditambahkan di depan. */
export function DesktopBreadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  const crumbs: Crumb[] = [{ label: "Beranda", href: "/" }, ...items];
  return (
    <nav
      aria-label="Jejak halaman"
      className={cn("hidden items-center gap-1.5 py-[18px] text-[13px] leading-[1.35] font-medium lg:flex", className)}
    >
      {crumbs.map((crumb, i) => (
        <Fragment key={`${crumb.label}-${i}`}>
          {i > 0 ? <ChevronRightIcon className="size-3.5 shrink-0 text-ink-500" strokeWidth={2} aria-hidden /> : null}
          {crumb.href && i < crumbs.length - 1 ? (
            <Link href={crumb.href} className="shrink-0 text-brand-600 hover:underline">
              {crumb.label}
            </Link>
          ) : (
            <span aria-current="page" className="truncate text-ink-500">
              {crumb.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
