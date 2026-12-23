"use client";

import { PrinterIcon, TriangleAlertIcon } from "lucide-react";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { TopBar } from "@/components/mobile/top-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { SkeletonText } from "@/components/ui/skeleton";
import { accountCardClass } from "@/features/account";
import { InvoiceDocument, InvoiceSkeleton, invoiceSheetClass } from "@/features/invoice";
import { cn } from "@/lib/utils";
import { useOrder, useStoreSettings } from "../hooks/use-orders";

function PrintButton({ ready, ...props }: { ready: boolean } & React.ComponentProps<typeof MButton>) {
  return (
    <MButton {...props} disabled={!ready} onClick={() => window.print()}>
      <PrinterIcon className="size-[18px]" />
      Cetak atau simpan PDF
    </MButton>
  );
}

/** Tanpa `code` berarti kode dari URL belum terbaca. */
function InvoiceHeader({ code, action }: { code?: string; action?: React.ReactNode }) {
  const orderHref = code ? `/pesanan/${encodeURIComponent(code)}` : "/pesanan";
  return (
    <>
      <DesktopBreadcrumb
        className="print:hidden"
        items={[
          { label: "Pesanan saya", href: "/pesanan" },
          { label: code ?? <SkeletonText bar="w-28" />, href: orderHref },
          { label: "Invoice" },
        ]}
      />
      <TopBar title="Invoice" backHref={orderHref} cart={false} right={action} />
    </>
  );
}

/** Kerangka yang sama dipakai saat memuat dan saat sudah siap, hanya isi lembarnya yang berganti. */
function InvoicePage({ code, ready, children }: { code?: string; ready: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <InvoiceHeader code={code} action={<PrintButton ready={ready} className="hidden lg:inline-flex" />} />
      {children}
      <StickyBar className="lg:hidden print:hidden">
        <PrintButton ready={ready} size="lg" block />
      </StickyBar>
    </div>
  );
}

export function OrderInvoiceSkeleton({ code }: { code?: string }) {
  return (
    <InvoicePage code={code} ready={false}>
      <InvoiceSkeleton />
    </InvoicePage>
  );
}

export function OrderInvoice({ code }: { code: string }) {
  const order = useOrder(code);
  const settings = useStoreSettings();

  if (order.data && settings.data) {
    return (
      <InvoicePage code={code} ready>
        <div className={invoiceSheetClass}>
          <InvoiceDocument order={order.data} store={settings.data} />
        </div>
      </InvoicePage>
    );
  }
  if (!order.isError && !settings.isError) return <OrderInvoiceSkeleton code={code} />;

  return (
    <div className="flex flex-1 flex-col">
      <InvoiceHeader code={code} />
      {order.error?.data?.code === "NOT_FOUND" ? (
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
      ) : (
        <ErrorState
          className={cn("lg:px-6 lg:py-14", accountCardClass)}
          onRetry={() => Promise.all([order.refetch(), settings.refetch()])}
        />
      )}
    </div>
  );
}
