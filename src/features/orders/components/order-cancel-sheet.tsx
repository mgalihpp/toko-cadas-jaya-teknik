"use client";

import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { BottomSheet, SheetRoot } from "@/components/mobile/sheet";
import { useCancelOrder } from "../hooks/use-orders";

/** Konfirmasi pembatalan. Terbuka selama `code` terisi. */
export function CancelOrderSheet({ code, onClose }: { code: string | null; onClose: () => void }) {
  const cancel = useCancelOrder();

  function confirm() {
    if (!code) return;
    cancel.mutate(
      { code },
      {
        onSuccess: () => {
          toast.success("Pesanan dibatalkan");
          onClose();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  }

  return (
    <SheetRoot open={code !== null} onOpenChange={(open) => !open && onClose()}>
      <BottomSheet title="Batalkan pesanan" className="lg:rounded-xl lg:p-6">
        <div className="flex flex-col gap-3 px-4 pt-2 pb-5 lg:p-0">
          <p className="text-[17px] font-bold text-ink-900 lg:text-xl lg:leading-[1.35]">Batalkan pesanan?</p>
          <p className="text-sm text-ink-500">Pesanan {code} akan dibatalkan dan tidak bisa dipulihkan.</p>
          <div className="flex gap-2.5 lg:mt-1.5 lg:justify-end">
            <MButton variant="outline" className="flex-1 lg:flex-none lg:text-sm" onClick={onClose}>
              Kembali
            </MButton>
            <MButton
              variant="danger"
              className="flex-1 lg:flex-none lg:text-sm"
              loading={cancel.isPending}
              onClick={confirm}
            >
              Batalkan pesanan
            </MButton>
          </div>
        </div>
      </BottomSheet>
    </SheetRoot>
  );
}
