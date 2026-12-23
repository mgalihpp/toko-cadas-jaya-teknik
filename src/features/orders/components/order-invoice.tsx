"use client";

import { PrinterIcon, TriangleAlertIcon } from "lucide-react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { TopBar } from "@/components/mobile/top-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { accountCardClass } from "@/features/account";
import { InvoiceDocument } from "@/features/invoice";
import { cn } from "@/lib/utils";
import { useOrder, useStoreSettings } from "../hooks/use-orders";

export function OrderInvoice({ code }: { code: string }) {
  const order = useOrder(code);
  const settings = useStoreSettings();
  const ready = order.data && settings.data;
  const orderHref = `/pesanan/${encodeURIComponent(code)}`;

  return (
    <div className={cn("flex flex-1 flex-col", ready && "pb-[76px] lg:pb-0")}>
      <DesktopBreadcrumb
        className="print:hidden"
        items={[{ label: "Pesanan saya", href: "/pesanan" }, { label: code, href: orderHref }, { label: "Invoice" }]}
      />
      <TopBar
        title="Invoice"
        backHref={orderHref}
        cart={false}
        right={
          ready ? (
            <MButton className="hidden lg:inline-flex" onClick={() => window.print()}>
              <PrinterIcon className="size-[18px]" />
              Cetak atau simpan PDF
            </MButton>
          ) : null
        }
      />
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
          className={cn("lg:px-6 lg:py-14", accountCardClass)}
          icon={TriangleAlertIcon}
          title="Invoice tidak ditemukan"
          description="Pesanan ini tidak ada atau bukan milik akunmu."
          action={
            <MLink href="/pesanan" className="h-[46px] px-6">
              Lihat pesanan saya
            </MLink>
          }
        />
      ) : order.isError || settings.isError ? (
        <ErrorState
          className={cn("lg:px-6 lg:py-14", accountCardClass)}
          onRetry={() => Promise.all([order.refetch(), settings.refetch()])}
        />
      ) : (
        <div role="status">
          <span className="sr-only">Memuat invoice</span>
          <Skeleton className="h-[560px] rounded-none lg:mx-auto lg:max-w-[794px] lg:rounded-[12px]" />
        </div>
      )}
    </div>
  );
}
