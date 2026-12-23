"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BanknoteIcon,
  ClockIcon,
  PackageIcon,
  ReceiptTextIcon,
  TriangleAlertIcon,
  UploadIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { use, useState, useSyncExternalStore, type ReactNode } from "react";
import { AdminCell, adminContentClass, AdminRow, AdminTable, KpiCard, type KpiTone } from "@/components/desktop/admin-ui";
import { AdminBellButton, AdminHeader } from "@/components/layout";
import { MLink } from "@/components/mobile/m-button";
import { ErrorState, OrderStatusBadge } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductThumb } from "@/features/cart";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

const DAY = 86_400_000;
const CHART_DAYS = 7;
const jakartaDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const weekday = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "short" });
const clock = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function compactRupiah(value: number) {
  if (value >= 1_000_000) return `Rp${(value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (value >= 1_000) return `Rp${Math.round(value / 1_000)} rb`;
  return `Rp${value}`;
}

function ago(date: Date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 60) return `${minutes} mnt`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam`;
  return `${Math.floor(hours / 24)} hari`;
}

type KpiItem = {
  icon: LucideIcon;
  desktopIcon?: LucideIcon;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  note: string;
};

const PHONE_KPI_TONES: Record<KpiTone, { box: string; note: string }> = {
  blue: { box: "bg-brand-100 text-brand-600", note: "text-brand-600" },
  yellow: { box: "bg-warning-soft text-warning", note: "text-warning" },
  red: { box: "bg-error-soft text-error", note: "text-error" },
  green: { box: "bg-success-soft text-success", note: "text-success" },
};

function PhoneKpi({ icon: Icon, tone, label, value, note }: KpiItem) {
  const t = PHONE_KPI_TONES[tone];
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-ink-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <span className={cn("flex size-[34px] items-center justify-center rounded-[10px]", t.box)}>
          <Icon className="size-5" strokeWidth={2} />
        </span>
        <p className="text-xs font-medium text-ink-500">{label}</p>
      </div>
      <p className="text-2xl font-bold text-ink-900">{value}</p>
      <p className={cn("text-xs font-medium", t.note)}>{note}</p>
    </div>
  );
}

const desktopKpiGrid = "hidden gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-4";

function Card({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "mx-3 mb-3 flex flex-col gap-2 rounded-xl lg:rounded-[12px] border border-ink-200 bg-white p-3.5 lg:m-0 lg:min-w-0 lg:p-5",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const noSubscription = () => () => {};

/**
 * Menu samping memakai query dasbor yang sama dan bisa selesai sebelum bagian ini terhidrasi.
 * Render pertama harus tetap kerangka seperti HTML dari server.
 */
function useHydrated() {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}

export function AdminDashboard() {
  use(io());
  const trpc = useTRPC();
  const hydrated = useHydrated();
  const [range] = useState(() => {
    const hour = 3_600_000;
    const to = new Date(Math.ceil(Date.now() / hour) * hour);
    return { from: new Date(to.getTime() - 30 * DAY), to };
  });

  const dashboard = useQuery(trpc.admin.finance.dashboard.queryOptions());
  const sales = useQuery(trpc.admin.finance.sales.queryOptions({ ...range, groupBy: "day" }));
  const confirmations = useQuery(
    trpc.admin.orders.list.queryOptions({ status: "menunggu_konfirmasi", pageSize: 5 }),
  );
  const ready = useQuery(trpc.admin.orders.list.queryOptions({ status: "dibayar", pageSize: 3 }));

  const now = new Date();
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  const chart = (() => {
    const totals = new Map(sales.data?.rows.map((r) => [r.period, r.total]));
    const points = Array.from({ length: CHART_DAYS }, (_, i) => {
      const date = new Date(range.to.getTime() - (CHART_DAYS - 1 - i) * DAY - 1);
      return { label: weekday.format(date).replace(".", ""), total: totals.get(jakartaDay.format(date)) ?? 0 };
    });
    const max = Math.max(1, ...points.map((p) => p.total));
    return { points, max, sum: points.reduce((s, p) => s + p.total, 0) };
  })();

  const d = dashboard.data;
  const delta = d ? d.newToday - d.newYesterday : 0;
  const header = (
    <AdminHeader title="Dasbor" subtitle={<span suppressHydrationWarning>{dateLabel}</span>} right={<AdminBellButton />} />
  );

  const queries = [dashboard, sales, confirmations, ready];
  const failed = queries.filter((query) => query.isLoadingError);
  if (failed.length > 0) {
    return (
      <div className="flex flex-1 flex-col">
        {header}
        <ErrorState
          description={failed[0].error?.message}
          onRetry={() => failed.forEach((query) => void query.refetch())}
        />
      </div>
    );
  }

  if (!hydrated || !d || queries.some((query) => query.isPending)) return <DashboardSkeleton header={header} />;

  const actionRows = [
    ...(confirmations.data?.items ?? []).map((o) => ({
      key: o.code,
      code: o.code,
      customer: o.recipientName,
      status: o.status,
      total: o.total,
      text: "Bukti transfer baru diunggah",
      at: o.createdAt,
      icon: <UploadIcon className="size-5 text-warning" strokeWidth={2} />,
      tone: "bg-warning-soft",
    })),
    ...(ready.data?.items ?? []).map((o) => ({
      key: o.code,
      code: o.code,
      customer: o.recipientName,
      status: o.status,
      total: o.total,
      text: "Siap diproses",
      at: o.createdAt,
      icon: <PackageIcon className="size-5 text-brand-600" strokeWidth={2} />,
      tone: "bg-brand-100",
    })),
  ];

  const kpis: KpiItem[] = [
    {
      icon: ReceiptTextIcon,
      tone: "blue",
      label: "Pesanan baru",
      value: d.newToday,
      note: delta === 0 ? "Sama seperti kemarin" : `${delta > 0 ? "+" : ""}${delta} dari kemarin`,
    },
    {
      icon: ClockIcon,
      tone: "yellow",
      label: "Menunggu konfirmasi",
      value: d.awaitingConfirmation,
      note: "Cek bukti transfer",
    },
    {
      icon: TriangleAlertIcon,
      tone: "red",
      label: "Stok menipis",
      value: d.lowStock.length,
      note: "Sisa 2 unit atau kurang",
    },
    {
      icon: WalletIcon,
      desktopIcon: BanknoteIcon,
      tone: "green",
      label: "Penjualan hari ini",
      value: compactRupiah(d.salesToday.total),
      note: `${d.salesToday.transactions} transaksi`,
    },
  ];

  return (
    <div className="flex flex-1 flex-col pb-3 lg:pb-0">
      {header}
      <div className={adminContentClass}>
        <div className="grid grid-cols-2 gap-2.5 p-3 lg:hidden">
          {kpis.map((kpi) => (
            <PhoneKpi key={kpi.label} {...kpi} />
          ))}
        </div>
        <div className={desktopKpiGrid}>
          {kpis.map((kpi) => (
            <KpiCard
              key={kpi.label}
              icon={kpi.desktopIcon ?? kpi.icon}
              tone={kpi.tone}
              label={kpi.label}
              value={kpi.value}
              hint={kpi.note}
            />
          ))}
        </div>

        <div className="lg:flex lg:items-start lg:gap-4">
        <Card
          title="Penjualan 7 hari"
          className="lg:flex-[2]"
          action={
            <span className="rounded-md bg-success-soft px-2 py-[3px] text-[11px] font-bold text-success lg:rounded-sm lg:leading-[1.2]">
              <span className="hidden lg:inline">Total </span>
              {compactRupiah(chart.sum)}
            </span>
          }
        >
          <div className="flex items-end gap-2 pt-2 lg:gap-4 lg:pt-2.5">
            {chart.points.map((p, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <p className="hidden text-[11px] leading-[1.35] font-medium text-ink-500 lg:block">{compactRupiah(p.total)}</p>
                <div className="flex h-[120px] w-full items-end lg:h-[220px]" title={formatRupiah(p.total)}>
                  <div
                    className={cn("w-full rounded-t-md", i === chart.points.length - 1 ? "bg-brand-600" : "bg-brand-200")}
                    style={{ height: `${Math.max(2, (p.total / chart.max) * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-ink-500 lg:text-xs lg:leading-[1.35]">{p.label}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Perlu tindakan"
          className="lg:hidden"
          action={
            <Link href="/admin/pesanan" className="text-[13px] font-bold text-brand-600">
              Semua
            </Link>
          }
        >
          {actionRows.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">Tidak ada yang perlu ditindaklanjuti.</p>
          ) : (
            <ul>
              {actionRows.map((row) => (
                <li key={`${row.key}-${row.text}`} className="border-b border-ink-200 last:border-b-0">
                  <Link href={`/admin/pesanan/${row.code}`} className="flex items-center gap-2.5 py-3">
                    <span className={cn("flex size-[42px] shrink-0 items-center justify-center rounded-xl", row.tone)}>
                      {row.icon}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <p className="truncate text-sm font-bold text-ink-900">
                        {row.code} · {formatRupiah(row.total)}
                      </p>
                      <p className="text-xs text-ink-500">{row.text}</p>
                    </div>
                    <span className="text-xs text-ink-500">{ago(row.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Stok menipis"
          className="lg:flex-1 lg:gap-1.5"
          action={
            <Link href="/admin/stok" className="text-[13px] font-bold text-brand-600">
              Kelola stok
            </Link>
          }
        >
          {d.lowStock.length === 0 ? (
            <p className="py-4 text-center text-sm text-ink-500">Semua stok aman.</p>
          ) : (
            <ul className="lg:flex lg:flex-col lg:gap-1.5">
              {d.lowStock.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-2.5 py-1.5 lg:nth-5:hidden">
                  <ProductThumb src={p.image} alt="" className="size-11 lg:rounded-md" />
                  <p className="line-clamp-2 flex-1 text-[13px] lg:line-clamp-1 font-medium text-ink-900">{p.name}</p>
                  <span className="rounded-md bg-error-soft px-2 py-[3px] text-[11px] font-bold whitespace-nowrap text-error lg:rounded-sm lg:leading-[1.2]">
                    {p.available <= 0 ? "Habis" : `Sisa ${p.available}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        </div>

        <section aria-labelledby="needs-action" className="hidden lg:flex lg:flex-col lg:gap-3">
          <h2 id="needs-action" className="text-lg leading-[1.35] font-bold text-ink-900">
            Perlu tindakan
          </h2>
          {actionRows.length === 0 ? (
            <p className="rounded-[12px] border border-ink-200 bg-white py-10 text-center text-sm text-ink-500">
              Tidak ada yang perlu ditindaklanjuti.
            </p>
          ) : (
            <AdminTable
              label="Pesanan yang perlu tindakan"
              columns="minmax(176px,1.2fr) 1.4fr 1fr 1.4fr 140px"
              head={[
                "Pesanan",
                "Pelanggan",
                "Total",
                "Status",
                <span key="action" className="sr-only">
                  Tindakan
                </span>,
              ]}
            >
              {actionRows.map((row) => {
                const needsProof = row.status === "menunggu_konfirmasi";
                return (
                  <AdminRow key={row.key}>
                    <AdminCell className="font-bold">{row.code}</AdminCell>
                    <AdminCell className="truncate">{row.customer}</AdminCell>
                    <AdminCell className="font-bold">{formatRupiah(row.total)}</AdminCell>
                    <AdminCell>
                      <OrderStatusBadge status={row.status} />
                    </AdminCell>
                    <AdminCell>
                      <MLink
                        href={`/admin/pesanan/${row.code}`}
                        variant={needsProof ? "primary" : "secondary"}
                        block
                        className="h-[38px] text-[13px]"
                      >
                        {needsProof ? "Cek bukti" : "Proses"}
                        <span className="sr-only"> pesanan {row.code}</span>
                      </MLink>
                    </AdminCell>
                  </AdminRow>
                );
              })}
            </AdminTable>
          )}
        </section>

        <Card title="Penjualan terbaru" className="lg:hidden">
          {d.latestSales.length === 0 ? (
            <p className="py-4 text-center text-sm text-ink-500">Belum ada penjualan.</p>
          ) : (
            <ul>
              {d.latestSales.map((o) => (
                <li key={o.code} className="flex items-center gap-2 border-b border-ink-200 py-2.5 last:border-b-0">
                  <div className="flex min-w-0 flex-1 flex-col gap-px">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {o.code} · {o.recipientName}
                    </p>
                    <p className="text-xs text-ink-500">
                      {o.paymentMethod === "transfer" ? "Transfer" : "Tunai"} · {clock.format(new Date(o.createdAt)).replace(":", ".")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-[3px]">
                    <p className="text-sm font-bold text-ink-900">{formatRupiah(o.total)}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

const skeletonPanel = "flex flex-col gap-3.5 rounded-[12px] border border-ink-200 bg-white p-5";

function DashboardSkeleton({ header }: { header: ReactNode }) {
  return (
    <div role="status" className="flex flex-1 flex-col">
      <span className="sr-only">Memuat dasbor</span>
      {header}
      <div className="lg:hidden">
        <div className="grid grid-cols-2 gap-2.5 p-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[104px] rounded-xl" />
          ))}
        </div>
        <Skeleton className="mx-3 mb-3 h-[190px] rounded-xl" />
        <Skeleton className="mx-3 mb-3 h-[210px] rounded-xl" />
      </div>
      <div className={cn("hidden", adminContentClass)}>
        <div className={desktopKpiGrid}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 rounded-[12px] border border-ink-200 bg-white p-5">
              <Skeleton className="size-[52px] shrink-0 rounded-[14px]" />
              <div className="flex min-w-0 flex-col gap-2">
                <Skeleton className="h-3 w-[90px]" />
                <Skeleton className="h-[26px] w-[70px]" />
                <Skeleton className="h-3 w-[110px] max-w-full" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div className={cn(skeletonPanel, "min-w-0 flex-[2]")}>
            <Skeleton className="h-[18px] w-[180px]" />
            <Skeleton className="h-60 rounded-[10px]" />
          </div>
          <div className={cn(skeletonPanel, "min-w-0 flex-1")}>
            <Skeleton className="h-[18px] w-[140px]" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-11 shrink-0 rounded-[10px]" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={skeletonPanel}>
          <Skeleton className="h-[18px] w-40" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-[52px] shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-2.5 w-[30%]" />
              </div>
              <Skeleton className="h-[22px] w-[100px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
