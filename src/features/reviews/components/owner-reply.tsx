import { ReplyIcon } from "lucide-react";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OwnerReply({
  reply,
  repliedAt,
  className,
}: {
  reply: string;
  repliedAt: Date | null;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-lg bg-ink-50 px-3 py-2.5", className)}>
      <div className="flex items-center gap-1.5">
        <ReplyIcon className="size-3.5 text-brand-700" strokeWidth={2} />
        <p className="text-xs font-bold text-brand-700">Balasan Cadas Jaya Teknik</p>
        {repliedAt ? <p className="ml-auto text-[11px] text-ink-500">{formatDate(repliedAt)}</p> : null}
      </div>
      <p className="text-[13px] leading-normal whitespace-pre-line text-ink-900">{reply}</p>
    </div>
  );
}

export function Initial({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={
        className ??
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[13px] font-bold text-brand-700"
      }
    >
      {Array.from(name)[0]?.toUpperCase() ?? "?"}
    </span>
  );
}
