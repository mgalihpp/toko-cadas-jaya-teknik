import { StoreDesktopHeader } from "@/components/desktop/store-desktop-header";
import { storeMainClass } from "@/components/layout/store-shell";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreDesktopHeader />
      <main className={storeMainClass}>{children}</main>
    </>
  );
}
