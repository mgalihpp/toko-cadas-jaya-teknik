"use client";

import { useQuery } from "@tanstack/react-query";
import { Tabs } from "radix-ui";
import { parseWeek, summarizeWeek } from "@/features/admin-settings/hours";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

export const tabClass =
  "border-b-[3px] border-transparent px-1 pt-3.5 pb-[11px] text-[15px] leading-[1.35] font-medium whitespace-nowrap text-ink-500 outline-none hover:text-brand-700 focus-visible:rounded-t-md focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:border-brand-600 data-[state=active]:font-bold data-[state=active]:text-brand-700";

export const bodyClass = "max-w-[640px] text-[15px] leading-[1.6] whitespace-pre-line text-ink-900";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 border-b border-ink-200 py-3 text-sm leading-[1.35]">
      <dt className="w-[200px] shrink-0 text-ink-500">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words text-ink-900">{value}</dd>
    </div>
  );
}

function FulfillmentInfo() {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.settings.get.queryOptions());
  const hours = data?.openingHours ? summarizeWeek(parseWeek(data.openingHours)) : null;
  const banks = [...new Set((data?.bankAccounts ?? []).map((account) => account.bank))].join(", ");
  return (
    <dl className="max-w-[640px]">
      <Row label="Ambil di toko" value={data?.address || "Alamat toko ada di halaman kontak."} />
      {hours?.open ? (
        <Row label="Jam buka" value={hours.closed ? `${hours.open}. Tutup: ${hours.closed}` : hours.open} />
      ) : null}
      <Row label="Dikirim" value="Isi alamat tujuan saat checkout. Ongkir dikonfirmasi oleh toko." />
      <Row
        label="Transfer bank"
        value={`${banks ? `${banks}. ` : ""}Unggah bukti bayar dalam ${data?.paymentWindowHours ?? 24} jam setelah memesan.`}
      />
      <Row label="Tunai" value="Bayar saat mengambil barang di toko atau saat barang diterima." />
    </dl>
  );
}

export function ProductDetailTabs({
  specs,
  description,
  reviewCount,
  className,
}: {
  specs: { label: string; value: string }[];
  description: string;
  reviewCount: number;
  className?: string;
}) {
  return (
    <Tabs.Root
      defaultValue="spesifikasi"
      className={cn("rounded-[12px] border border-ink-200 bg-white p-5", className)}
    >
      <div className="mb-3.5 flex gap-7 border-b border-ink-200">
        <Tabs.List aria-label="Informasi produk" className="flex gap-7">
          <Tabs.Trigger value="spesifikasi" className={tabClass}>
            Spesifikasi
          </Tabs.Trigger>
          <Tabs.Trigger value="deskripsi" className={tabClass}>
            Deskripsi
          </Tabs.Trigger>
          <Tabs.Trigger value="pengambilan" className={tabClass}>
            Pengambilan dan pembayaran
          </Tabs.Trigger>
        </Tabs.List>
        <a href="#ulasan" className={tabClass}>
          Ulasan ({reviewCount})
        </a>
      </div>
      <Tabs.Content value="spesifikasi" className="outline-none">
        <dl className="max-w-[640px]">
          {specs.map((spec) => (
            <Row key={spec.label} {...spec} />
          ))}
        </dl>
        <p className={cn(bodyClass, "mt-8")}>{description}</p>
      </Tabs.Content>
      <Tabs.Content value="deskripsi" className="outline-none">
        <p className={bodyClass}>{description}</p>
      </Tabs.Content>
      <Tabs.Content value="pengambilan" className="outline-none">
        <FulfillmentInfo />
      </Tabs.Content>
    </Tabs.Root>
  );
}
