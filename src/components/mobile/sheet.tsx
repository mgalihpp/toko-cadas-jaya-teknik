"use client";

import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// iOS Safari tidak mendukung `interactive-widget`, jadi keyboard menutupi
// elemen `fixed`. Ukur tinggi keyboard dari visualViewport dan angkat sheet.
function useKeyboardInset(el: HTMLElement | null) {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !el) return;
    // Di layar lebar sheet tampil sebagai dialog di tengah, jadi tidak perlu diangkat.
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    const update = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.setProperty("bottom", `${inset}px`);
      el.style.setProperty("max-height", `${Math.min(vv.height * 0.88, vv.height - 16)}px`);
      const active = document.activeElement;
      if (inset > 0 && active instanceof HTMLElement && el.contains(active)) {
        active.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    };

    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    update();
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      el.style.removeProperty("bottom");
      el.style.removeProperty("max-height");
    };
  }, [el]);
}

export const SheetRoot = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

function Overlay() {
  return (
    <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgba(10,31,51,.5)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
  );
}

const DESKTOP_SHAPES = {
  dialog:
    "lg:top-1/2 lg:bottom-auto lg:max-h-[85svh] lg:max-w-[480px] lg:-translate-y-1/2 lg:rounded-[16px] lg:pt-3 lg:pb-2 lg:data-open:fade-in-0 lg:data-open:zoom-in-95 lg:data-open:slide-in-from-bottom-0 lg:data-closed:fade-out-0 lg:data-closed:slide-out-to-bottom-0",
  panel:
    "lg:inset-y-0 lg:right-0 lg:left-auto lg:mx-0 lg:max-h-none lg:w-[440px] lg:max-w-none lg:rounded-none lg:p-3 lg:shadow-[-10px_0_40px_rgba(0,0,0,.2)] lg:data-open:slide-in-from-bottom-0 lg:data-open:slide-in-from-right lg:data-closed:slide-out-to-bottom-0 lg:data-closed:slide-out-to-right",
} as const;

export function BottomSheet({
  className,
  children,
  title,
  desktop = "dialog",
  ...props
}: Omit<React.ComponentProps<typeof Dialog.Content>, "title"> & {
  title: string;
  /** Bentuk di desktop: dialog di tengah, atau panel penuh di sisi kanan. */
  desktop?: "dialog" | "panel";
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const startY = useRef<number | null>(null);
  const [contentEl, setContentEl] = useState<HTMLDivElement | null>(null);
  useKeyboardInset(contentEl);
  return (
    <Dialog.Portal>
      <Overlay />
      <Dialog.Content
        ref={setContentEl}
        aria-describedby={undefined}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88svh] w-full max-w-[430px] flex-col rounded-t-[20px] bg-white outline-none data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom",
          DESKTOP_SHAPES[desktop],
          className,
        )}
        {...props}
      >
        <Dialog.Title className="sr-only">{title}</Dialog.Title>
        <Dialog.Close ref={closeRef} className="hidden" tabIndex={-1} aria-hidden />
        <div
          className="flex h-5 shrink-0 touch-none items-start justify-center pt-2 lg:hidden"
          onTouchStart={(e) => {
            startY.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            if (startY.current !== null && e.changedTouches[0].clientY - startY.current > 60) {
              closeRef.current?.click();
            }
            startY.current = null;
          }}
        >
          <span className="h-1 w-10 rounded-full bg-ink-300" aria-hidden />
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export function SideDrawer({
  className,
  children,
  title,
  ...props
}: Omit<React.ComponentProps<typeof Dialog.Content>, "title"> & { title: string }) {
  return (
    <Dialog.Portal>
      <Overlay />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn(
          "fixed inset-y-0 left-1/2 z-50 flex w-[316px] max-w-[85vw] -translate-x-[min(215px,50vw)] flex-col lg:left-0 lg:translate-x-0 rounded-r-[20px] bg-white shadow-[8px_0_30px_rgba(0,0,0,.25)] outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left",
          className,
        )}
        {...props}
      >
        <Dialog.Title className="sr-only">{title}</Dialog.Title>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
