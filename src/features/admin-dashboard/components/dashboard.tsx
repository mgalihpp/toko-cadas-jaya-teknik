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
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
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
  note: ReactNode;
};

/** Bagian kartu angka yang tidak bergantung data, dipakai juga oleh kerangkanya. */
const KPI = {
  newOrders: { icon: ReceiptTextIcon, tone: "blue", label: "Pesanan baru" },
  awaiting: { icon: ClockIcon, tone: "yellow", label: "Menunggu konfirmasi", note: "Cek bukti transfer" },
  lowStock: { icon: TriangleAlertIcon, tone: "red", label: "Stok menipis", note: "Sisa 2 unit atau kurang" },
  sales: { icon: WalletIcon, desktopIcon: BanknoteIcon, tone: "green", label: "Penjualan hari ini" },
} satisfies Record<string, Omit<KpiItem, "value" | "note"> & { note?: string }>;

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

function KpiGrid({ items }: { items: KpiItem[] }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 p-3 lg:hidden">
        {items.map((kpi) => (
          <PhoneKpi key={kpi.label} {...kpi} />
        ))}
      </div>
      <div className="hidden gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-4">
        {items.map((kpi) => (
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
    </>
  );
}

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
      ...KPI.newOrders,
      value: d.newToday,
      note: delta === 0 ? "Sama seperti kemarin" : `${delta > 0 ? "+" : ""}${delta} dari kemarin`,
    },
    { ...KPI.awaiting, value: d.awaitingConfirmation },
    { ...KPI.lowStock, value: d.lowStock.length },
    { ...KPI.sales, value: compactRupiah(d.salesToday.total), note: `${d.salesToday.transactions} transaksi` },
  ];

  return (
    <div className={pageClass}>
      {header}
      <div className={adminContentClass}>
        <KpiGrid items={kpis} />

        <div className={middleRowClass}>
        <Card
          title="Penjualan 7 hari"
          className="lg:flex-[2]"
          action={
            <span className={cn(chipClass, "bg-success-soft text-success")}>
              <span className="hidden lg:inline">Total </span>
              {compactRupiah(chart.sum)}
            </span>
          }
        >
          <div className={chartClass}>
            {chart.points.map((p, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <p className="hidden text-[11px] leading-[1.35] font-medium text-ink-500 lg:block">{compactRupiah(p.total)}</p>
                <div className={barClass} title={formatRupiah(p.total)}>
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
          action={allOrdersLink}
        >
          {actionRows.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">Tidak ada yang perlu ditindaklanjuti.</p>
          ) : (
            <ul>
              {actionRows.map((row) => (
                <li key={`${row.key}-${row.text}`} className="border-b border-ink-200 last:border-b-0">
                  <Link href={`/admin/pesanan/${row.code}`} className={actionRowClass}>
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
          action={stockLink}
        >
          {d.lowStock.length === 0 ? (
            <p className="py-4 text-center text-sm text-ink-500">Semua stok aman.</p>
          ) : (
            <ul className={stockListClass}>
              {d.lowStock.slice(0, 5).map((p) => (
                <li key={p.id} className={stockRowClass}>
                  <ProductThumb src={p.image} alt="" className="size-11 lg:rounded-md" />
                  <p className="line-clamp-2 flex-1 text-[13px] lg:line-clamp-1 font-medium text-ink-900">{p.name}</p>
                  <span className={cn(chipClass, "bg-error-soft whitespace-nowrap text-error")}>
                    {p.available <= 0 ? "Habis" : `Sisa ${p.available}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        </div>

        <section aria-labelledby="needs-action" className={desktopActionsClass}>
          <h2 id="needs-action" className={desktopActionsTitle}>
            Perlu tindakan
          </h2>
          {actionRows.length === 0 ? (
            <p className="rounded-[12px] border border-ink-200 bg-white py-10 text-center text-sm text-ink-500">
              Tidak ada yang perlu ditindaklanjuti.
            </p>
          ) : (
            <AdminTable label="Pesanan yang perlu tindakan" columns={ACTION_COLUMNS} head={ACTION_HEAD}>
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
                <li key={o.code} className={saleRowClass}>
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

const pageClass = "flex flex-1 flex-col pb-3 lg:pb-0";
const middleRowClass = "lg:flex lg:items-start lg:gap-4";
const chipClass = "rounded-md px-2 py-[3px] text-[11px] font-bold lg:rounded-sm lg:leading-[1.2]";
const chartClass = "flex items-end gap-2 pt-2 lg:gap-4 lg:pt-2.5";
const barClass = "flex h-[120px] w-full items-end lg:h-[220px]";
const actionRowClass = "flex items-center gap-2.5 py-3";
const stockListClass = "lg:flex lg:flex-col lg:gap-1.5";
const stockRowClass = "flex items-center gap-2.5 py-1.5 lg:nth-5:hidden";
const saleRowClass = "flex items-center gap-2 border-b border-ink-200 py-2.5 last:border-b-0";
const desktopActionsClass = "hidden lg:flex lg:flex-col lg:gap-3";
const desktopActionsTitle = "text-lg leading-[1.35] font-bold text-ink-900";

const ACTION_COLUMNS = "minmax(176px,1.2fr) 1.4fr 1fr 1.4fr 140px";
const ACTION_HEAD = [
  "Pesanan",
  "Pelanggan",
  "Total",
  "Status",
  <span key="action" className="sr-only">
    Tindakan
  </span>,
];

const allOrdersLink = (
  <Link href="/admin/pesanan" className="text-[13px] font-bold text-brand-600">
    Semua
  </Link>
);
const stockLink = (
  <Link href="/admin/stok" className="text-[13px] font-bold text-brand-600">
    Kelola stok
  </Link>
);

const SKELETON_BARS = ["45%", "70%", "35%", "85%", "55%", "65%", "100%"];
const SKELETON_ROWS = [0, 1, 2, 3, 4];

function DashboardSkeleton({ header }: { header: ReactNode }) {
  const value = <SkeletonText bar="w-14" />;
  const note = <SkeletonText bar="w-24" />;
  const kpis: KpiItem[] = Object.values(KPI).map((kpi) => ({ note, ...kpi, value }));
  return (
    <div role="status" className={pageClass}>
      <span className="sr-only">Memuat dasbor</span>
      {header}
      <div className={adminContentClass}>
        <KpiGrid items={kpis} />

        <div className={middleRowClass}>
          <Card
            title="Penjualan 7 hari"
            className="lg:flex-[2]"
            action={
              <span className={cn(chipClass, "bg-success-soft")}>
                <SkeletonText bar="w-12 lg:w-20" />
              </span>
            }
          >
            <div className={chartClass}>
              {SKELETON_BARS.map((height, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <SkeletonText className="hidden text-[11px] leading-[1.35] lg:flex" bar="w-10" />
                  <div className={barClass}>
                    <Skeleton className="w-full rounded-b-none" style={{ height }} />
                  </div>
                  <SkeletonText className="text-[11px] lg:text-xs lg:leading-[1.35]" bar="w-6" />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Perlu tindakan" className="lg:hidden" action={allOrdersLink}>
            <div>
              {SKELETON_ROWS.map((i) => (
                <div key={i} className="border-b border-ink-200 last:border-b-0">
                  <div className={actionRowClass}>
                    <Skeleton className="size-[42px] shrink-0 rounded-xl" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <SkeletonText className="text-sm" bar="w-4/5" />
                      <SkeletonText className="text-xs" bar="w-1/2" />
                    </div>
                    <SkeletonText className="text-xs" bar="w-10" />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Stok menipis" className="lg:flex-1 lg:gap-1.5" action={stockLink}>
            <div className={stockListClass}>
              {SKELETON_ROWS.map((i) => (
                <div key={i} className={stockRowClass}>
                  <Skeleton className="size-11 shrink-0 rounded-lg lg:rounded-md" />
                  <SkeletonText className="flex-1 text-[13px]" bar="w-4/5" />
                  <Skeleton className="h-[19px] w-12" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className={desktopActionsClass}>
          <h2 className={desktopActionsTitle}>Perlu tindakan</h2>
          <AdminTable label="Memuat pesanan yang perlu tindakan" columns={ACTION_COLUMNS} head={ACTION_HEAD}>
            {SKELETON_ROWS.map((i) => (
              <AdminRow key={i}>
                <AdminCell>
                  <SkeletonText bar="w-32" />
                </AdminCell>
                <AdminCell>
                  <SkeletonText bar="w-28" />
                </AdminCell>
                <AdminCell>
                  <SkeletonText bar="w-24" />
                </AdminCell>
                <AdminCell>
                  <Skeleton className="h-[19px] w-32" />
                </AdminCell>
                <AdminCell>
                  <Skeleton className="h-[38px] rounded-[10px]" />
                </AdminCell>
              </AdminRow>
            ))}
          </AdminTable>
        </div>

        <Card title="Penjualan terbaru" className="lg:hidden">
          <div>
            {SKELETON_ROWS.map((i) => (
              <div key={i} className={saleRowClass}>
                <div className="flex min-w-0 flex-1 flex-col gap-px">
                  <SkeletonText className="text-sm" bar="w-4/5" />
                  <SkeletonText className="text-xs" bar="w-24" />
                </div>
                <div className="flex flex-col items-end gap-[3px]">
                  <SkeletonText className="text-sm" bar="w-20" />
                  <Skeleton className="h-[19px] w-16" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
