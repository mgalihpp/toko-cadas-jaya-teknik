"use client";

import { ChevronDownIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** Pilihan filter kotak putih di desktop. `prefix` tampil sebelum nilai, misalnya "Rating: Semua". */
export function DesktopSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  prefix,
  icon,
  className,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  prefix?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const current = options.find((option) => option.value === value)?.label ?? label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${current}`}
        className={cn(
          "flex h-11 min-w-[130px] shrink-0 items-center justify-between gap-2 rounded-[10px] border-[1.5px] border-ink-200 bg-white px-3.5 text-sm font-medium text-ink-900 outline-none hover:border-ink-300 focus-visible:border-brand-600",
          className,
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate text-left">
          {prefix ? `${prefix}: ` : ""}
          {current}
        </span>
        <ChevronDownIcon className="size-4 shrink-0" strokeWidth={2} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 min-w-(--radix-dropdown-menu-trigger-width) overflow-y-auto">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(next as T)}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value} className="py-2 text-sm">
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
