"use client";

import { ClockIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function remaining(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

const boxClass =
  "flex items-center gap-1.5 rounded-[18px] bg-warning-soft px-3.5 py-[7px] lg:gap-2 lg:self-stretch lg:rounded-[10px] lg:py-2.5";
const textClass = "text-sm lg:text-[15px] lg:leading-[1.35]";

export function PaymentCountdownSkeleton() {
  return (
    <div className={boxClass}>
      <ClockIcon className="size-[18px] text-warning lg:size-5" strokeWidth={2} />
      <SkeletonText className={textClass} bar="w-40" />
    </div>
  );
}

export function PaymentCountdown({
  expiresAt,
  onExpire,
}: {
  expiresAt: Date;
  onExpire?: () => void;
}) {
  const target = new Date(expiresAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const expired = now !== null && now >= target;
  useEffect(() => {
    if (expired) onExpire?.();
  }, [expired, onExpire]);

  return (
    <div className={boxClass}>
      <ClockIcon className="size-[18px] text-warning lg:size-5" strokeWidth={2} />
      <p className={cn(textClass, "font-bold text-warning")} aria-label="Sisa waktu pembayaran">
        Bayar dalam {now === null ? "--:--:--" : remaining(target, now)}
      </p>
    </div>
  );
}
