import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const STEPS = ["Keranjang", "Checkout", "Pembayaran", "Selesai"] as const;

export type CheckoutStep = (typeof STEPS)[number];

/** Langkah belanja di atas halaman checkout dan pembayaran, hanya di desktop. */
export function CheckoutStepper({
  current,
  links,
  className,
}: {
  current: CheckoutStep;
  /** Langkah selesai yang masih boleh dibuka lagi. */
  links?: Partial<Record<CheckoutStep, string>>;
  className?: string;
}) {
  const currentIndex = STEPS.indexOf(current);
  return (
    <nav aria-label="Langkah belanja" className={cn("hidden py-5 lg:block", className)}>
      <ol className="flex items-center gap-3.5 text-sm leading-[1.35]">
        {STEPS.map((step, index) => {
          const done = index < currentIndex;
          const active = index === currentIndex;
          const href = done ? links?.[step] : undefined;
          const labelClass = cn(
            active ? "font-bold text-ink-900" : done ? "font-medium text-ink-900" : "font-medium text-ink-500",
          );
          return (
            <li key={step} aria-current={active ? "step" : undefined} className="flex items-center gap-3.5">
              {index > 0 ? (
                <span
                  aria-hidden
                  className={cn("h-0.5 w-[60px]", index <= currentIndex ? "bg-brand-600" : "bg-[#DCE3EA]")}
                />
              ) : null}
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn(
                    "flex size-[30px] items-center justify-center rounded-full font-bold",
                    index <= currentIndex ? "bg-brand-600 text-white" : "bg-[#DCE3EA] text-ink-500",
                  )}
                >
                  {done ? <CheckIcon className="size-4" strokeWidth={3} /> : index + 1}
                </span>
                {href ? (
                  <Link href={href} className={cn(labelClass, "hover:text-brand-600 hover:underline")}>
                    {step}
                  </Link>
                ) : (
                  <span className={labelClass}>{step}</span>
                )}
                {done ? <span className="sr-only">, selesai</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
