import { StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const filled = Math.round(value);
  return (
    <span role="img" aria-label={label} className="inline-flex shrink-0 items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          aria-hidden
          strokeWidth={0}
          className={cn(
            "size-3.5",
            n <= filled ? "fill-star text-star" : "fill-star-empty text-star-empty",
            className,
          )}
        />
      ))}
    </span>
  );
}
