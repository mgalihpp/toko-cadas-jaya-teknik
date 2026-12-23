"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { HouseIcon, RefreshCwIcon, TriangleAlertIcon, WifiOffIcon } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useIsDesktop } from "@/components/desktop/use-is-desktop";
import { MButton, MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { ErrorState } from "@/components/shared";

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Halaman gagal dimuat. HP memakai ErrorState biasa, desktop memakai tata letak lebar. */
export function LoadError({
  title,
  onRetry,
  secondary,
}: {
  title: string;
  onRetry: () => void;
  /** Tombol kedua di HP. Di desktop selalu "Kembali ke beranda". */
  secondary?: React.ReactNode;
}) {
  const isDesktop = useIsDesktop();
  const { reset } = useQueryErrorResetBoundary();
  const offline = useSyncExternalStore(
    subscribeOnline,
    () => !navigator.onLine,
    () => false,
  );

  useEffect(() => {
    if (!isDesktop || !offline) return;
    toast("Gagal memuat. Tidak ada koneksi internet.", {
      id: "offline",
      icon: <TriangleAlertIcon className="size-5 text-[#FF9DB0]" strokeWidth={2} />,
    });
  }, [isDesktop, offline]);

  function retry() {
    reset();
    onRetry();
  }

  return (
    <>
      <TopBar title={title} backHref="/" cart={false} className="lg:hidden" />
      <ErrorState onRetry={retry} secondary={secondary} className="lg:hidden" />
      <div className="hidden flex-col items-center gap-3.5 pt-[100px] pb-[60px] text-center lg:flex">
        <span className="flex size-[140px] items-center justify-center rounded-full bg-error-soft">
          <WifiOffIcon className="size-16 text-error" strokeWidth={1.6} />
        </span>
        <h1 className="text-[28px] leading-[1.35] font-bold text-ink-900">
          {offline ? "Koneksi terputus" : "Halaman belum bisa dimuat"}
        </h1>
        <p className="max-w-[460px] text-base leading-[1.35] text-ink-500">
          {offline
            ? "Periksa jaringanmu, lalu coba muat ulang. Data yang sudah tampil tetap tersimpan sementara."
            : "Periksa koneksi internetmu, lalu coba lagi."}
        </p>
        <div className="flex items-center gap-2.5">
          <MButton size="lg" onClick={retry} className="px-[30px]">
            <RefreshCwIcon className="size-[18px]" />
            Coba lagi
          </MButton>
          <MLink href="/" size="lg" variant="secondary" className="px-6">
            <HouseIcon className="size-[18px]" />
            Kembali ke beranda
          </MLink>
        </div>
      </div>
    </>
  );
}
