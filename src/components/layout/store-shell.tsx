import { Suspense } from "react";
import { StoreDesktopHeader } from "@/components/desktop/store-desktop-header";
import { BottomNav } from "@/components/mobile/bottom-nav";
import { EdgeGestures } from "@/components/mobile/edge-gestures";
import { PullToRefresh } from "@/components/mobile/pull-to-refresh";

/** Lebar konten toko di layar besar, sama dengan header desktop. */
export const storeMainClass =
  "flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[1200px] lg:px-6 lg:py-5 xl:px-0";

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreDesktopHeader />
      <main className={storeMainClass}>{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
        <EdgeGestures />
      </Suspense>
      <PullToRefresh />
    </>
  );
}
