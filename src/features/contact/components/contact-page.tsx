"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarIcon, ClockIcon, MapPinIcon, PhoneIcon, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { ErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { describeOpeningHours } from "../opening-hours";
import { STORE_MAPS_EMBED_URL, STORE_MAPS_URL } from "../store-location";

function Row({
  icon: Icon,
  label,
  action,
  children,
}: {
  icon: LucideIcon;
  label: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-ink-200 bg-white px-4 py-3 lg:gap-3.5 lg:px-0 lg:py-4 lg:last:border-b-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 lg:size-12">
        <Icon className="size-5 text-brand-600 lg:size-6" strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px lg:gap-0.5">
        <p className="text-xs text-ink-500 lg:leading-[1.35]">{label}</p>
        <div className="text-sm font-medium break-words text-ink-900 lg:text-[15px] lg:leading-[1.35]">{children}</div>
      </div>
      {action ? <span className="lg:hidden">{action}</span> : null}
    </div>
  );
}

const columnsClass = "flex flex-col lg:flex-row-reverse lg:items-start lg:gap-6";
/** Lebar 440px di desain adalah lebar isi, belum termasuk padding dan garis tepi. */
const cardClass =
  "flex flex-col lg:box-content lg:w-[440px] lg:shrink-0 lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:p-5";

function NotSet() {
  return <span className="font-normal text-ink-500">Belum diatur</span>;
}

export function ContactPage() {
  const trpc = useTRPC();
  const { data, isPending, isError, refetch } = useQuery(trpc.settings.get.queryOptions());
  const address = data?.address.trim() ?? "";
  const phone = data?.phone.trim() ?? "";
  const hours = describeOpeningHours(data?.openingHours ?? "");
  const tel = `tel:${phone.replace(/[^\d+]/g, "")}`;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      toast.success("Alamat disalin");
    } catch {
      toast.error("Gagal menyalin alamat");
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Kontak dan lokasi" backHref="/saya" cart={false} className="lg:hidden" />
      <DesktopBreadcrumb items={[{ label: "Kontak" }]} />
      {isPending ? (
        <div role="status" aria-label="Memuat informasi kontak" className={columnsClass}>
          <Skeleton className="mb-px h-[190px] rounded-none lg:mb-0 lg:h-[420px] lg:flex-1 lg:rounded-[12px]" />
          <div className={cn(cardClass, "gap-px lg:gap-4")}>
            <Skeleton className="hidden h-[30px] w-3/5 lg:block" />
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[64px] rounded-none lg:rounded-lg" />
            ))}
            <Skeleton className="hidden h-[64px] rounded-lg lg:block" />
            <Skeleton className="hidden h-[50px] rounded-[10px] lg:block" />
          </div>
        </div>
      ) : isError ? (
        <ErrorState
          title="Gagal memuat informasi kontak"
          onRetry={() => void refetch()}
          className="lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white"
        />
      ) : (
        <div className={columnsClass}>
          <div className="relative h-[190px] bg-brand-100 lg:h-[420px] lg:flex-1 lg:overflow-hidden lg:rounded-[12px] lg:bg-linear-135 lg:from-[#DCEBF8] lg:to-brand-200">
            <MapPinIcon
              aria-hidden
              className="absolute inset-0 m-auto hidden size-[72px] text-error lg:block"
              strokeWidth={2}
            />
            <iframe
              src={STORE_MAPS_EMBED_URL}
              title="Lokasi Cadas Jaya Teknik di Google Maps"
              className="relative size-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <a
              href={STORE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="absolute right-3 bottom-3 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-brand-700 shadow-[0_2px_8px_rgba(10,40,70,.2)] lg:right-4 lg:bottom-4 lg:px-3.5 lg:py-2 lg:text-[13px] lg:leading-[1.35]"
            >
              Buka di peta
            </a>
          </div>
          <div className={cn(cardClass, "lg:gap-1")}>
            <h1 className="hidden text-[22px] leading-[1.35] font-bold text-ink-900 lg:block">Kontak dan lokasi</h1>
            <Row
              icon={MapPinIcon}
              label="Alamat"
              action={
                address ? (
                  <button type="button" onClick={copyAddress} className="text-[13px] font-bold text-brand-600">
                    Salin
                  </button>
                ) : null
              }
            >
              {address ? <span className="whitespace-pre-line">{address}</span> : <NotSet />}
            </Row>
            <Row
              icon={PhoneIcon}
              label="Telepon"
              action={
                phone ? (
                  <a href={tel} className="text-[13px] font-bold text-brand-600">
                    Telepon
                  </a>
                ) : null
              }
            >
              {phone || <NotSet />}
            </Row>
            <Row icon={ClockIcon} label="Jam operasional">
              {hours?.open ? hours.open : <NotSet />}
            </Row>
            {hours?.closed ? (
              <Row icon={CalendarIcon} label="Hari libur">
                {hours.closed}
              </Row>
            ) : null}
            {phone ? (
              <div className="p-4 lg:p-0">
                <MLink href={tel} size="lg" block>
                  <PhoneIcon className="size-[18px]" />
                  Telepon toko
                </MLink>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
