"use client";

import { addMonths, format, startOfMonth, subDays } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { jakartaToday, parseYmd, rangeLabel, toYmd } from "../jakarta";

const triggerClass =
  "flex h-11 shrink-0 items-center gap-2 rounded-[10px] border-[1.5px] border-ink-200 bg-white px-3.5 text-sm text-ink-900 outline-none hover:border-ink-300 focus-visible:border-brand-600";

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1));

/** Pilihan bulan di desktop. Nilainya "yyyy-MM", sama seperti input type="month" di HP. */
export function MonthPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = parseYmd(`${value}-01`) ?? jakartaToday();
  const [year, setYear] = useState(selected.getFullYear());
  const current = format(jakartaToday(), "yyyy-MM");
  const yearButton =
    "flex size-9 items-center justify-center rounded-lg text-ink-900 hover:bg-ink-100 disabled:text-ink-300 disabled:hover:bg-transparent";
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setYear(selected.getFullYear());
        setOpen(next);
      }}
    >
      <PopoverTrigger
        aria-label={`Bulan: ${format(selected, "MMMM yyyy", { locale: localeId })}`}
        className={cn(triggerClass, "font-bold")}
      >
        <CalendarIcon className="size-[18px] text-brand-600" strokeWidth={1.8} />
        {format(selected, "MMMM yyyy", { locale: localeId })}
        <ChevronDownIcon className="size-4" strokeWidth={2} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[280px]">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Tahun sebelumnya" onClick={() => setYear(year - 1)} className={yearButton}>
            <ChevronLeftIcon className="size-4" />
          </button>
          <p aria-live="polite" className="text-sm font-bold text-ink-900">
            {year}
          </p>
          <button
            type="button"
            aria-label="Tahun berikutnya"
            disabled={year >= Number(current.slice(0, 4))}
            onClick={() => setYear(year + 1)}
            className={yearButton}
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {MONTHS.map((month) => {
            const key = `${year}-${format(month, "MM")}`;
            return (
              <button
                key={key}
                type="button"
                aria-label={`${format(month, "MMMM", { locale: localeId })} ${year}`}
                aria-pressed={key === value}
                disabled={key > current}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={cn(
                  "h-10 rounded-lg text-sm font-medium disabled:text-ink-300",
                  key === value ? "bg-brand-600 text-white" : "text-ink-900 enabled:hover:bg-ink-100",
                )}
              >
                {format(month, "MMM", { locale: localeId })}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export type DateRangeValue = { from: string; to: string };

export function monthToDate(today = jakartaToday()): DateRangeValue {
  return { from: toYmd(startOfMonth(today)), to: toYmd(today) };
}

function presets(): { label: string; range: DateRangeValue }[] {
  const today = jakartaToday();
  const lastMonth = startOfMonth(addMonths(today, -1));
  return [
    { label: "Hari ini", range: { from: toYmd(today), to: toYmd(today) } },
    { label: "7 hari terakhir", range: { from: toYmd(subDays(today, 6)), to: toYmd(today) } },
    { label: "30 hari terakhir", range: { from: toYmd(subDays(today, 29)), to: toYmd(today) } },
    { label: "Bulan ini", range: monthToDate(today) },
    { label: "Bulan lalu", range: { from: toYmd(lastMonth), to: toYmd(subDays(startOfMonth(today), 1)) } },
  ];
}

/** Pilihan rentang tanggal di desktop: pintasan di kiri, kalender di kanan. */
export function DateRangePicker({
  value,
  onChange,
  allowAll,
  prominent,
}: {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  /** Tambahkan pilihan "Semua tanggal". */
  allowAll?: boolean;
  /** Ikon kalender dan teks tebal, dipakai sebagai pemilih periode laporan. */
  prominent?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<Date | null>(null);
  const label = rangeLabel(value.from, value.to);
  const options = allowAll ? [...presets(), { label: "Semua tanggal", range: { from: "", to: "" } }] : presets();
  const active = options.find((o) => o.range.from === value.from && o.range.to === value.to)?.label;

  function apply(range: DateRangeValue) {
    onChange(range);
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setStart(null);
        setOpen(next);
      }}
    >
      <PopoverTrigger
        aria-label={`Rentang tanggal: ${label}`}
        className={cn(triggerClass, "min-w-[150px] justify-between", prominent ? "font-bold" : "font-medium")}
      >
        {prominent ? <CalendarIcon className="size-[18px] text-brand-600" strokeWidth={1.8} /> : null}
        {label}
        <ChevronDownIcon className="size-4" strokeWidth={2} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto flex-row gap-3">
        <div className="flex w-[140px] flex-col gap-0.5 border-r border-ink-200 pr-2.5">
          {options.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option.label === active}
              onClick={() => apply(option.range)}
              className={cn(
                "h-9 rounded-lg px-2.5 text-left text-sm",
                option.label === active ? "bg-brand-100 font-bold text-brand-700" : "text-ink-900 hover:bg-ink-100",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <Calendar
            mode="range"
            locale={localeId}
            defaultMonth={parseYmd(value.to) ?? jakartaToday()}
            today={jakartaToday()}
            disabled={{ after: jakartaToday() }}
            selected={start ? { from: start, to: undefined } : { from: parseYmd(value.from), to: parseYmd(value.to) }}
            onDayClick={(day, modifiers) => {
              if (modifiers.disabled) return;
              if (!start) return setStart(day);
              const [from, to] = day < start ? [day, start] : [start, day];
              apply({ from: toYmd(from), to: toYmd(to) });
            }}
            className="[--cell-size:--spacing(8)]"
          />
          <p className="px-2 pb-1 text-xs text-ink-500">
            {start ? "Sekarang pilih tanggal akhir." : "Klik tanggal awal, lalu tanggal akhir."}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
