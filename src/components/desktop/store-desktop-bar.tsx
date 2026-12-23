"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  BellIcon,
  ChevronDownIcon,
  HeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ReceiptTextIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CartButton } from "@/components/mobile/header-buttons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/produk", label: "Katalog" },
  { href: "/pesanan", label: "Pesanan" },
] as const;

function DesktopSearch() {
  const pathname = usePathname();
  const params = useSearchParams();
  return <SearchForm current={pathname === "/produk" ? (params.get("q") ?? "") : ""} />;
}

function SearchForm({ current = "" }: { current?: string }) {
  const router = useRouter();
  return (
    <form
      role="search"
      className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-white pr-1.5 pl-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q");
        const text = typeof q === "string" ? q.trim() : "";
        router.push(text ? `/produk?q=${encodeURIComponent(text)}` : "/produk");
      }}
    >
      <SearchIcon className="size-[22px] shrink-0 text-brand-600" strokeWidth={2} />
      <input
        type="search"
        name="q"
        key={current}
        defaultValue={current}
        aria-label="Cari produk"
        placeholder="Cari bor, gerinda, kompresor, trafo las"
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-ink-500 [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        className="flex h-9 shrink-0 items-center rounded-lg bg-brand-600 px-5 text-sm font-bold text-white hover:bg-brand-700"
      >
        Cari
      </button>
    </form>
  );
}

function UserMenu() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  if (isPending) return <Skeleton className="h-10 rounded-full opacity-30" />;

  if (!session) {
    return (
      <Link
        href="/masuk"
        className="flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-brand-700 hover:bg-brand-50"
      >
        <UserIcon className="size-[18px]" strokeWidth={2} />
        Masuk
      </Link>
    );
  }

  const isAdmin = session.user.role === "admin";
  const item = "gap-2.5 py-2 text-sm";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex max-w-full items-center gap-2 rounded-full py-1 pr-1 pl-1 text-white outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
          <UserIcon className="size-5 text-brand-600" strokeWidth={2} />
        </span>
        <span className="truncate text-sm font-medium">{session.user.name}</span>
        <ChevronDownIcon className="size-4 shrink-0" strokeWidth={2} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {isAdmin ? (
          <DropdownMenuItem asChild className={item}>
            <Link href="/admin">
              <LayoutDashboardIcon className="size-4" />
              Panel admin
            </Link>
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem asChild className={item}>
              <Link href="/saya">
                <UserIcon className="size-4" />
                Profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={item}>
              <Link href="/pesanan">
                <ReceiptTextIcon className="size-4" />
                Pesanan saya
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={item}>
              <Link href="/favorit">
                <HeartIcon className="size-4" />
                Favorit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={item}>
              <Link href="/notifikasi">
                <BellIcon className="size-4" />
                Notifikasi
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={cn(item, "text-error focus:text-error")}
          onSelect={async () => {
            await signOut();
            queryClient.clear();
            router.push("/");
            router.refresh();
          }}
        >
          <LogOutIcon className="size-4 text-error" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function StoreDesktopBar() {
  return <BarFrame pathname={usePathname() ?? "/"} search={<DesktopSearch />} />;
}

/** Isi bar yang sama sebelum alamat halaman terbaca, jadi belum ada menu yang ditandai aktif. */
export function StoreDesktopBarSkeleton() {
  return <BarFrame pathname="" search={<SearchForm />} />;
}

function BarFrame({ pathname, search }: { pathname: string; search: React.ReactNode }) {
  return (
    <div className="flex h-20 items-center bg-gradient-to-b from-brand-700 to-brand-600">
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-3.5 px-6 xl:px-0">
        <Link href="/" aria-label="Cadas Jaya Teknik, ke beranda" className="flex w-[230px] shrink-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="size-[76px]" />
        </Link>
        {search}
        <nav aria-label="Navigasi utama" className="mx-2 flex shrink-0 items-center gap-[22px]">
          {NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-[15px] text-white hover:underline hover:underline-offset-4",
                  active ? "font-bold" : "font-medium",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <CartButton tone="light" />
        {/* Lebarnya tetap supaya kolom cari dan menu tidak bergeser saat status masuk terbaca. */}
        <div className="w-[168px] shrink-0">
          <UserMenu />
        </div>
      </div>
    </div>
  );
}
