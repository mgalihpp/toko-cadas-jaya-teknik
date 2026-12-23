"use client";

import { useQuery } from "@tanstack/react-query";
import { PrinterIcon, TriangleAlertIcon } from "lucide-react";
import { adminContentClass, adminTopActionClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { InvoiceDocument, InvoiceSkeleton, invoiceSheetClass } from "@/features/invoice";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

/** Kode belum diketahui selama alamat halamannya masih dibaca. */
export function AdminOrderInvoiceSkeleton() {
  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <InvoiceHeader orderHref="/admin/pesanan" printDisabled />
      <div className={adminContentClass}>
        <InvoiceLoading />
      </div>
    </div>
  );
}

function InvoiceLoading() {
  return (
    <>
      <InvoiceSkeleton />
      <PrintBar disabled />
    </>
  );
}

function PrintBar({ disabled }: { disabled?: boolean }) {
  return (
    <StickyBar className="lg:hidden print:hidden">
      <MButton size="lg" block disabled={disabled} onClick={() => window.print()}>
        <PrinterIcon className="size-[18px]" />
        Cetak atau simpan PDF
      </MButton>
    </StickyBar>
  );
}

function InvoiceHeader({
  orderHref,
  canPrint = true,
  printDisabled,
}: {
  orderHref: string;
  canPrint?: boolean;
  printDisabled?: boolean;
}) {
  return (
    <AdminHeader
      title="Invoice"
      backHref={orderHref}
      desktopActions={
        <>
          <MLink href={orderHref} variant="outline" className={adminTopActionClass}>
            Kembali ke pesanan
          </MLink>
          {canPrint ? (
            <MButton className={adminTopActionClass} disabled={printDisabled} onClick={() => window.print()}>
              <PrinterIcon className="size-[18px]" />
              Cetak
            </MButton>
          ) : null}
        </>
      }
    />
  );
}

export function AdminOrderInvoice({ code }: { code: string }) {
  const trpc = useTRPC();
  const order = useQuery(trpc.admin.orders.byCode.queryOptions({ code }, { retry: false }));
  const settings = useQuery(trpc.settings.get.queryOptions());
  const ready = Boolean(order.data && settings.data);
  const failed = !ready && (order.isError || settings.isError);
  const orderHref = `/admin/pesanan/${encodeURIComponent(code)}`;

  return (
    <div className={cn("flex flex-1 flex-col", !failed && "pb-[76px] lg:pb-0")}>
      <InvoiceHeader orderHref={orderHref} canPrint={!failed} printDisabled={!ready} />
      <div className={adminContentClass}>
        {order.data && settings.data ? (
          <>
            <div className={invoiceSheetClass}>
              <InvoiceDocument order={order.data} store={settings.data} />
            </div>
            <PrintBar />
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
          <InvoiceLoading />
        )}
      </div>
    </div>
  );
}
