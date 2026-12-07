"use client";

import { ArrowLeftIcon, MinusIcon, PlusIcon, ScanIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const MIN = 0.3;
const MAX = 2;

export function CanvasBoard({ back, children }: { back: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 40, y: 80, k: 0.8 });
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    setView((v) => {
      const k = Math.min(MAX, Math.max(MIN, v.k * factor));
      const r = root.current?.getBoundingClientRect();
      const px = cx ?? (r ? r.width / 2 : 0);
      const py = cy ?? (r ? r.height / 2 : 0);
      return { k, x: px - ((px - v.x) / v.k) * k, y: py - ((py - v.y) / v.k) * k };
    });
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect();
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      } else {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const onKey = (e: React.KeyboardEvent) => {
    const step = 60;
    if (e.key === "ArrowLeft") setView((v) => ({ ...v, x: v.x + step }));
    else if (e.key === "ArrowRight") setView((v) => ({ ...v, x: v.x - step }));
    else if (e.key === "ArrowUp") setView((v) => ({ ...v, y: v.y + step }));
    else if (e.key === "ArrowDown") setView((v) => ({ ...v, y: v.y - step }));
    else if (e.key === "+" || e.key === "=") zoomAt(1.2);
    else if (e.key === "-") zoomAt(1 / 1.2);
    else if (e.key === "0") setView({ x: 40, y: 80, k: 1 });
    else if (e.key === "1") setView({ x: 40, y: 80, k: 0.8 });
  };

  return (
    <div
      ref={root}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.pan) return;
        drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d) setView((v) => ({ ...v, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
      }}
      onPointerUp={() => (drag.current = null)}
      className="fixed inset-0 z-[41] cursor-grab touch-none overflow-hidden bg-ds-page outline-none active:cursor-grabbing"
      style={{
        backgroundImage: "radial-gradient(rgba(12,17,30,0.14) 1px, transparent 1px)",
        backgroundSize: `${20 * view.k}px ${20 * view.k}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
    >
      <div
        data-pan
        className="absolute top-0 left-0 w-[1500px] origin-top-left"
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
      >
        {children}
      </div>

      <Link
        href={back}
        className="ds-pill-shadow fixed top-4 left-4 z-10 flex h-9 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium"
      >
        <ArrowLeftIcon className="size-4" /> Docs
      </Link>
      <div className="ds-pill-shadow fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white p-1">
        <button type="button" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.2)} className="flex size-8 items-center justify-center rounded-full hover:bg-ds-pill"><MinusIcon className="size-4" /></button>
        <span className="w-12 text-center text-xs font-medium tabular-nums">{Math.round(view.k * 100)}%</span>
        <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.2)} className="flex size-8 items-center justify-center rounded-full hover:bg-ds-pill"><PlusIcon className="size-4" /></button>
        <button type="button" aria-label="Fit" onClick={() => setView({ x: 40, y: 80, k: 0.8 })} className="flex size-8 items-center justify-center rounded-full hover:bg-ds-pill"><ScanIcon className="size-4" /></button>
      </div>
      <p className="pointer-events-none fixed right-4 bottom-4 z-10 max-w-xs rounded-2xl bg-white/90 px-4 py-2 text-xs text-ds-muted shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">
        Scroll or drag empty space to pan. Ctrl or Command and scroll to zoom. Arrow keys pan, + and − zoom, 0 resets, 1 fits.
      </p>
    </div>
  );
}
