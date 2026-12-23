"use client";

import { useQuery } from "@tanstack/react-query";
import { PrinterIcon, TriangleAlertIcon } from "lucide-react";
import { adminContentClass, adminTopActionClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { InvoiceDocument } from "@/features/invoice";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

export function AdminOrderInvoice({ code }: { code: string }) {
  const trpc = useTRPC();
  const order = useQuery(trpc.admin.orders.byCode.queryOptions({ code }, { retry: false }));
  const settings = useQuery(trpc.settings.get.queryOptions());
  const ready = order.data && settings.data;
  const orderHref = `/admin/pesanan/${encodeURIComponent(code)}`;

  return (
    <div className={cn("flex flex-1 flex-col", ready && "pb-[76px] lg:pb-0")}>
      <AdminHeader
        title="Invoice"
        backHref={orderHref}
        desktopActions={
          <>
            <MLink href={orderHref} variant="outline" className={adminTopActionClass}>
              Kembali ke pesanan
            </MLink>
            {ready ? (
              <MButton className={adminTopActionClass} onClick={() => window.print()}>
                <PrinterIcon className="size-[18px]" />
                Cetak
              </MButton>
            ) : null}
          </>
        }
      />
      <div className={adminContentClass}>
        {order.data && settings.data ? (
          <>
            <div className="lg:mx-auto lg:w-full lg:max-w-[794px] lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-ink-200">
              <InvoiceDocument order={order.data} store={settings.data} />
            </div>
            <StickyBar className="lg:hidden print:hidden">
              <MButton size="lg" block onClick={() => window.print()}>
                <PrinterIcon className="size-[18px]" />
                Cetak atau simpan PDF
              </MButton>
            </StickyBar>
          </>
        ) : order.error?.data?.code === "NOT_FOUND" ? (
          <EmptyState
            icon={TriangleAlertIcon}
            title="Invoice tidak ditemukan"
            description="Kode pesanan ini tidak ada."
            action={<MLink href="/admin/pesanan">Lihat semua pesanan</MLink>}
            className={cn(panelClass, "lg:py-14")}
          />
        ) : order.isError || settings.isError ? (
          <ErrorState
            onRetry={() => Promise.all([order.refetch(), settings.refetch()])}
            className={cn(panelClass, "lg:py-14")}
          />
        ) : (
          <div role="status">
            <span className="sr-only">Memuat invoice</span>
            <Skeleton className="h-[560px] rounded-none lg:mx-auto lg:max-w-[794px] lg:rounded-[12px]" />
          </div>
        )}
      </div>
    </div>
  );
}
