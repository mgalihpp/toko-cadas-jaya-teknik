"use client";

import { useQuery } from "@tanstack/react-query";
import { HeartIcon, WifiOffIcon } from "lucide-react";
import { MButton, MLink } from "@/components/mobile/m-button";
import { TopBar } from "@/components/mobile/top-bar";
import { EmptyState } from "@/components/shared";
import { AccountLayout, accountCardClass } from "@/features/account";
import { ProductCard, ProductGridSkeleton } from "@/features/catalog";
import { useIsCustomer } from "@/features/cart";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

const gridClass = "lg:grid-cols-3 lg:gap-4 lg:p-0 xl:grid-cols-4";

export function FavoritesPage() {
  const trpc = useTRPC();
  const { session, isPending: sessionPending, isCustomer } = useIsCustomer();
  const { data, isPending, isError, refetch } = useQuery(
    trpc.favorites.list.queryOptions(undefined, { enabled: isCustomer }),
  );
  const emptyClass = cn("lg:px-6 lg:py-14", accountCardClass);

  return (
    <AccountLayout title="Favorit saya" active="favorit">
      <TopBar title="Favorit saya" backHref="/saya" className="lg:hidden" />
      {sessionPending || (isCustomer && isPending) ? (
        <ProductGridSkeleton count={8} className={gridClass} />
      ) : !session || !isCustomer ? (
        <EmptyState
          className={emptyClass}
          icon={HeartIcon}
          title="Masuk untuk melihat favorit"
          description="Produk yang kamu sukai tersimpan di akunmu."
          action={
            <MLink href="/masuk?next=/favorit" className="h-[46px] px-6">
              Masuk
            </MLink>
          }
        />
      ) : isError ? (
        <EmptyState
          className={emptyClass}
          icon={WifiOffIcon}
          title="Koneksi terputus"
          description="Produk favorit belum bisa dimuat. Periksa internet lalu coba lagi."
          action={
            <MButton className="px-7" onClick={() => refetch()}>
              Coba lagi
            </MButton>
          }
        />
      ) : !data || data.length === 0 ? (
        <EmptyState
          className={emptyClass}
          icon={HeartIcon}
          title="Belum ada favorit"
          description="Ketuk ikon hati pada produk untuk menyimpannya di sini."
          action={
            <MLink href="/produk" className="h-[46px] px-6">
              Lihat katalog
            </MLink>
          }
        />
      ) : (
        <div className={cn("grid grid-cols-2 gap-2.5 px-3 py-2.5", gridClass)}>
          {data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
