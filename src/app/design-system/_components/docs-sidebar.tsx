"use client";

import {
  ChevronDownIcon,
  HomeIcon,
  ImageIcon,
  MenuIcon,
  PanelLeftIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BASE, NAV } from "./nav";

function Logo() {
  return (
    <Link
      href={BASE}
      className="flex min-w-0 items-center gap-2.5 rounded-full text-base font-medium outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span
        aria-hidden
        className="size-8 shrink-0 bg-brand-600"
        style={{
          maskImage: "url(/logo.svg)",
          maskSize: "contain",
          maskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskImage: "url(/logo.svg)",
          WebkitMaskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
        }}
      />
      <span className="truncate">Cadas Jaya</span>
    </Link>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname().replace(/\/$/, "");
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <label className="ds-pill-shadow flex h-9 shrink-0 items-center gap-2 rounded-full bg-white px-3 text-sm text-ds-muted">
        <SearchIcon className="size-3.5 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          className="min-w-0 flex-1 bg-transparent text-ds-fg outline-none placeholder:text-ds-muted"
        />
        <kbd className="rounded-md bg-ds-pill px-1.5 text-[11px] font-medium">Ctrl K</kbd>
      </label>

      <nav aria-label="Documentation" className="flex flex-col gap-0.5">
        {!q ? (
          <Link
            href={BASE}
            onClick={onNavigate}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-full px-3 text-sm font-medium text-ds-muted",
              pathname === BASE && "ds-pill-shadow bg-white text-ds-fg",
            )}
          >
            <HomeIcon className="size-4 shrink-0" />
            Introduction
          </Link>
        ) : null}

        {!q || "canvas".includes(q) ? (
          <Link
            href={`${BASE}/canvas`}
            onClick={onNavigate}
            className="flex h-9 items-center gap-2.5 rounded-full px-3 text-sm font-medium text-ds-muted"
          >
            <ImageIcon className="size-4 shrink-0" />
            Canvas
          </Link>
        ) : null}

        {NAV.map((g) => {
          const links = g.links.filter((l) => !q || l.label.toLowerCase().includes(q));
          if (links.length === 0) return null;
          const open = q ? true : !closed[g.key];
          const Icon = g.icon;
          return (
            <div key={g.key} className="mt-2 flex flex-col gap-0.5">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setClosed((c) => ({ ...c, [g.key]: !c[g.key] }))}
                className="flex h-9 items-center gap-2.5 rounded-full px-2.5 text-left text-sm font-semibold text-ds-fg"
              >
                <Icon className="size-4 shrink-0 text-ds-muted" />
                <span className="flex-1">{g.title}</span>
                <span className="text-xs font-medium text-ds-muted">{g.links.length}</span>
                <ChevronDownIcon
                  className={cn("size-3.5 text-ds-muted transition-transform", !open && "-rotate-90")}
                />
              </button>
              {open ? (
                <ul className="flex flex-col gap-0.5">
                  {links.map((l) => {
                    const active = pathname === l.href;
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={onNavigate}
                          className={cn(
                            "flex h-8 items-center rounded-full px-3 text-sm font-medium text-ds-muted hover:text-ds-fg",
                            "ml-7",
                            active && "ds-pill-shadow bg-white text-ds-fg",
                          )}
                        >
                          {l.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </nav>
    </>
  );
}

export function DocsSidebar() {
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col gap-4 overflow-x-hidden overflow-y-auto px-3 py-6 [scrollbar-width:none] lg:flex",
          collapsed ? "w-0 px-0 opacity-0" : "w-64",
        )}
      >
        <div className="flex items-center justify-between pl-1">
          <Logo />
          <button
            type="button"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="flex size-8 items-center justify-center rounded-full text-ds-muted hover:bg-white"
          >
            <PanelLeftIcon className="size-4" />
          </button>
        </div>
        <SidebarBody />
      </aside>

      {collapsed ? (
        <button
          type="button"
          aria-label="Expand sidebar"
          onClick={() => setCollapsed(false)}
          className="ds-pill-shadow fixed top-4 left-4 z-30 hidden size-9 items-center justify-center rounded-full bg-white lg:flex"
        >
          <PanelLeftIcon className="size-4" />
        </button>
      ) : null}

      <button
        type="button"
        aria-label="Open navigation"
        onClick={() => setMobile(true)}
        className="ds-pill-shadow fixed top-4 left-4 z-30 flex size-9 items-center justify-center rounded-full bg-white lg:hidden"
      >
        <MenuIcon className="size-4" />
      </button>
      {mobile ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
            className="absolute inset-0 bg-ds-fg/30"
          />
          <aside className="ds-page-gradient absolute inset-y-0 left-0 flex w-72 flex-col gap-4 overflow-y-auto px-3 py-6">
            <div className="flex items-center justify-between pl-1">
              <Logo />
              <button type="button" aria-label="Close navigation" onClick={() => setMobile(false)}>
                <XIcon className="size-4" />
              </button>
            </div>
            <SidebarBody onNavigate={() => setMobile(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
