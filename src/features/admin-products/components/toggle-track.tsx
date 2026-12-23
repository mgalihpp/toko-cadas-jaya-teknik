import { cn } from "@/lib/utils";

/** Gambar sakelar saja. Pemakainya yang memasang `role="switch"` dan aksinya. */
export function ToggleTrack({ on }: { on: boolean }) {
  return (
    <span className={cn("relative block h-[26px] w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand-600" : "bg-ink-300")}>
      <span
        className={cn(
          "absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-all",
          on ? "left-[21px]" : "left-[3px]",
        )}
      />
    </span>
  );
}
