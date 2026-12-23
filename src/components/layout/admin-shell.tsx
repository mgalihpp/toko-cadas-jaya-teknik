"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BellIcon,
  ChartColumnIcon,
  ChevronLeftIcon,
  FileTextIcon,
  LayersIcon,
  LayoutGridIcon,
  ListIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  ReceiptTextIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  StoreIcon,
  UserIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { PullToRefresh } from "@/components/mobile/pull-to-refresh";
import { SheetClose, SheetRoot, SideDrawer } from "@/components/mobile/sheet";
import { useSwipe } from "@/components/mobile/use-swipe";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

export type AdminShellUser = { name: string; email: string };

type Counts = { orders: number; stock: number; reviews: number };

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Label dan ikon khusus sidebar desktop kalau beda dari menu HP. */
  desktop?: { label?: string; icon?: LucideIcon };
  count?: keyof Counts;
};

const DRAWER_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dasbor", icon: ChartColumnIcon },
  { href: "/admin/produk", label: "Produk", icon: PackageIcon },
  { href: "/admin/kategori", label: "Kategori", icon: LayoutGridIcon, desktop: { icon: LayersIcon } },
  { href: "/admin/stok", label: "Stok", icon: ListIcon, count: "stock" },
  { href: "/admin/pesanan", label: "Pesanan", icon: ReceiptTextIcon, count: "orders" },
  { href: "/admin/ulasan", label: "Ulasan", icon: StarIcon, count: "reviews" },
  { href: "/admin/transaksi", label: "Transaksi", icon: WalletIcon },
  { href: "/admin/laporan", label: "Laporan penjualan", icon: FileTextIcon, desktop: { label: "Laporan" } },
  { href: "/admin/pengaturan", label: "Pengaturan toko", icon: SettingsIcon, desktop: { label: "Pengaturan" } },
];

const TAB_ITEMS = [
  { href: "/admin", label: "Dasbor", icon: ChartColumnIcon },
  { href: "/admin/pesanan", label: "Pesanan", icon: ReceiptTextIcon },
  { href: "/admin/produk", label: "Produk", icon: PackageIcon },
] as const;

const ROOT_PATHS = ["/admin", "/admin/pesanan", "/admin/produk"];
const NAV_HIDDEN = ["/admin/pengaturan", "/admin/produk/", "/admin/pesanan/", "/admin/kategori/"];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

const noSubscribe = () => () => {};

export function useAdminCounts() {
  const trpc = useTRPC();
  const dashboard = useQuery(trpc.admin.finance.dashboard.queryOptions());
  const reviews = useQuery(trpc.admin.reviews.unrepliedCount.queryOptions());
  // Bagian halaman di dalam Suspense bisa hydrate setelah angka ini datang, jadi hasil render
  // pertamanya harus tetap sama dengan HTML dari server.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const data = hydrated ? dashboard.data : undefined;
  const unreplied = hydrated ? reviews.data : undefined;
  return {
    awaiting: data?.awaitingConfirmation ?? 0,
    counts: {
      orders: (data?.awaitingConfirmation ?? 0) + (data?.inProcess ?? 0),
      stock: data?.lowStock.length ?? 0,
      reviews: unreplied ?? 0,
    } satisfies Counts,
  };
}

const MenuContext = createContext<() => void>(() => {});

const headerButton =
  "relative flex size-11 shrink-0 items-center justify-center rounded-full text-white lg:text-brand-700 lg:hover:bg-ink-100";

export type AdminSearch = {
  placeholder: string;
  defaultValue?: string;
  onSearch: (text: string) => void;
};

/**
 * Kolom pencarian di top bar admin versi desktop. Tanpa `search`, kata kunci dicari di pesanan
 * dulu, lalu di produk. Bukan `<form>`, karena sebagian halaman membungkus header ini dengan form.
 */
function AdminDesktopSearch({ search }: { search?: AdminSearch }) {
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const submit = async (text: string) => {
    if (search) return search.onSearch(text);
    if (!text) return;
    const q = encodeURIComponent(text);
    const [orders, products] = await Promise.all([
      queryClient.fetchQuery(trpc.admin.orders.list.queryOptions({ q: text, pageSize: 1 })),
      queryClient.fetchQuery(trpc.admin.products.list.queryOptions({ q: text, pageSize: 1 })),
    ]).catch(() => [null, null]);
    router.push(!orders?.total && products?.total ? `/admin/produk?q=${q}` : `/admin/pesanan?q=${q}`);
  };

  const placeholder = search?.placeholder ?? "Cari pesanan atau produk";
  return (
    <div
      role="search"
      className="hidden h-[42px] w-[280px] shrink-0 items-center gap-2 rounded-[10px] border-[1.5px] border-transparent bg-ink-50 px-3 focus-within:border-brand-600 lg:flex"
    >
      <SearchIcon className="size-[18px] shrink-0 text-ink-500" strokeWidth={2} />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        key={search?.defaultValue}
        defaultValue={search?.defaultValue}
        maxLength={100}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          void submit(e.currentTarget.value.trim());
        }}
        className="min-w-0 flex-1 bg-transparent text-[13px] text-ink-900 outline-none placeholder:text-ink-500 [&::-webkit-search-cancel-button]:hidden"
      />
    </div>
  );
}

export function AdminHeader({
  title,
  desktopTitle,
  subtitle,
  backHref,
  right,
  badge,
  desktopActions,
  search,
}: {
  title: React.ReactNode;
  /** Judul versi desktop kalau beda dari HP. */
  desktopTitle?: React.ReactNode;
  /** `subtitle`, `backHref`, `right`, dan `badge` hanya tampil di HP. */
  subtitle?: React.ReactNode;
  backHref?: string;
  right?: React.ReactNode;
  badge?: React.ReactNode;
  /** Tombol di top bar desktop, tampil di kiri kolom pencarian. */
  desktopActions?: React.ReactNode;
  search?: AdminSearch;
}) {
  const openMenu = useContext(MenuContext);
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 flex h-[60px] shrink-0 items-center gap-0.5 bg-gradient-to-b from-brand-900 to-brand-700 px-1 lg:h-[68px] lg:gap-4 lg:border-b lg:border-ink-200 lg:bg-none lg:bg-white lg:px-7">
      {backHref !== undefined ? (
        backHref ? (
          <Link href={backHref} aria-label="Kembali" className={cn(headerButton, "lg:hidden")}>
            <ChevronLeftIcon className="size-6" strokeWidth={1.8} />
          </Link>
        ) : (
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => router.back()}
            className={cn(headerButton, "lg:hidden")}
          >
            <ChevronLeftIcon className="size-6" strokeWidth={1.8} />
          </button>
        )
      ) : (
        <button type="button" aria-label="Buka menu" onClick={openMenu} className={cn(headerButton, "lg:hidden")}>
          <MenuIcon className="size-6" strokeWidth={1.8} />
        </button>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-[17px] leading-[1.35] font-bold text-white lg:text-[22px] lg:text-ink-900">
          {desktopTitle ? (
            <>
              <span className="lg:hidden">{title}</span>
              <span className="hidden lg:inline">{desktopTitle}</span>
            </>
          ) : (
            title
          )}
        </h1>
        {subtitle ? <p className="truncate text-xs leading-[1.35] text-[#CFE4F6] lg:hidden">{subtitle}</p> : null}
      </div>
      <div className="flex items-center gap-0.5 lg:hidden">
        {badge}
        {right}
      </div>
      {desktopActions ? <div className="hidden items-center gap-2 lg:flex">{desktopActions}</div> : null}
      <AdminDesktopSearch search={search} />
      <BellLink className="hidden lg:flex" />
    </header>
  );
}

function BellLink({ className, ring = "border-brand-700" }: { className?: string; ring?: string }) {
  const { awaiting } = useAdminCounts();
  return (
    <Link
      href="/admin/pesanan?status=menunggu_konfirmasi"
      aria-label={awaiting > 0 ? `${awaiting} pesanan menunggu konfirmasi` : "Pesanan menunggu konfirmasi"}
      className={cn(headerButton, className)}
    >
      <BellIcon className="size-6" strokeWidth={1.8} />
      {awaiting > 0 ? (
        <span
          className={cn(
            "absolute top-0.5 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 bg-accent-yellow px-1 text-[11px] leading-none font-bold text-ink-900",
            ring,
          )}
        >
          {awaiting}
        </span>
      ) : null}
    </Link>
  );
}

/** Tombol lonceng untuk header admin di HP. Di desktop lonceng sudah ada di top bar. */
export function AdminBellButton() {
  return <BellLink className="lg:hidden" />;
}

export function AdminHeaderAction({
  label,
  onClick,
  href,
  children,
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  children: React.ReactNode;
}) {
  if (href) {
    return (
      <Link href={href} aria-label={label} className={headerButton}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={headerButton}>
      {children}
    </button>
  );
}

function AdminDrawer({
  open,
  onOpenChange,
  user,
  counts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminShellUser;
  counts: Counts;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const swipe = useSwipe<HTMLDivElement>({ onLeft: () => onOpenChange(false) });
  return (
    <SheetRoot open={open} onOpenChange={onOpenChange}>
      <SideDrawer title="Menu admin">
        <div ref={swipe} className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-col gap-2 rounded-tr-[20px] bg-gradient-to-b from-brand-900 to-brand-600 px-4 pt-[30px] pb-[18px]">
            <span className="flex size-[52px] items-center justify-center rounded-full bg-white">
              <StoreIcon className="size-7 text-brand-600" strokeWidth={1.9} />
            </span>
            <p className="text-base leading-[1.35] font-bold text-white">{user.name}</p>
            <p className="text-[13px] leading-[1.35] text-[#CFE4F6]">{user.email}</p>
          </div>
          <nav aria-label="Menu admin" className="flex-1 overflow-y-auto py-2">
            {DRAWER_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              const count = item.count ? counts[item.count] : 0;
              return (
                <SheetClose asChild key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex h-[50px] items-center gap-3.5 px-4 text-[15px]",
                      active ? "bg-brand-100 font-bold text-brand-700" : "font-medium text-ink-900",
                    )}
                  >
                    <item.icon
                      className={cn("size-[22px]", active ? "text-brand-700" : "text-brand-600")}
                      strokeWidth={1.9}
                    />
                    <span className="flex-1">{item.label}</span>
                    {count > 0 ? (
                      <span className="inline-flex rounded-md bg-brand-100 px-2 py-[3px] text-[11px] leading-[1.2] font-bold text-brand-700">
                        {count}
                      </span>
                    ) : null}
                  </Link>
                </SheetClose>
              );
            })}
          </nav>
          <div className="flex flex-col gap-2 border-t border-ink-200 px-4 pt-3 pb-5">
            <button
              type="button"
              onClick={async () => {
                await signOut();
                queryClient.clear();
                onOpenChange(false);
                router.push("/admin/masuk");
                router.refresh();
              }}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-error bg-white text-[15px] font-bold text-error"
            >
              <LogOutIcon className="size-5" />
              Keluar
            </button>
          </div>
        </div>
      </SideDrawer>
    </SheetRoot>
  );
}

/** Tanpa `user`, nama dan email diganti garis selama sesi masih dicek. */
function AdminSidebar({ pathname, user, counts }: { pathname: string; user?: AdminShellUser; counts?: Counts }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return (
    <aside className="sticky top-0 hidden h-svh w-[272px] shrink-0 flex-col bg-gradient-to-b from-brand-900 to-brand-700 px-3 py-5 lg:flex">
      <Link href="/admin" className="mb-[22px] flex items-center gap-2.5 px-2">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-white">
          <StoreIcon className="size-[22px] text-brand-600" strokeWidth={1.9} />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-base leading-none font-bold text-white">Cadas Jaya</span>
          <span className="text-[11px] leading-[1.35] font-medium text-brand-300">Panel Admin</span>
        </span>
      </Link>
      <nav aria-label="Menu admin" className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {DRAWER_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const count = item.count ? (counts?.[item.count] ?? 0) : 0;
          const Icon = item.desktop?.icon ?? item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-[46px] shrink-0 items-center gap-3 rounded-[10px] px-3 text-sm text-white",
                active ? "bg-white/[.16] font-bold" : "font-medium hover:bg-white/[.08]",
              )}
            >
              <Icon className="size-5 shrink-0" strokeWidth={active ? 2.1 : 1.8} />
              <span className="flex-1 truncate">{item.desktop?.label ?? item.label}</span>
              {count > 0 ? (
                <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-accent-yellow px-1.5 text-xs leading-none font-bold text-ink-900">
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-3 flex items-center gap-2.5 border-t border-white/[.18] px-2 pt-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
          <UserIcon className="size-5 text-brand-600" strokeWidth={2} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          {user ? (
            <>
              <span className="truncate text-[13px] font-bold text-white">{user.name}</span>
              <span className="truncate text-[11px] text-brand-300">{user.email}</span>
            </>
          ) : (
            <Skeleton className="h-9 opacity-30" />
          )}
        </span>
        <button
          type="button"
          aria-label="Keluar"
          title="Keluar"
          onClick={async () => {
            await signOut();
            queryClient.clear();
            router.push("/admin/masuk");
            router.refresh();
          }}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/[.12] hover:text-white"
        >
          <LogOutIcon className="size-[18px]" />
        </button>
      </div>
    </aside>
  );
}

function AdminBottomNav({ pendingOrders, onMenu }: { pendingOrders: number; onMenu: () => void }) {
  const pathname = usePathname();
  const tab = (active: boolean) =>
    cn(
      "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px]",
      active ? "font-bold text-brand-700" : "font-medium text-ink-500",
    );
  return (
    <nav
      aria-label="Navigasi admin"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto flex h-[68px] w-full max-w-[430px] border-t border-ink-200 bg-white pb-1.5 lg:hidden"
    >
      {TAB_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={tab(active)}>
            <span className={cn("mb-[3px] h-[3px] w-6 rounded-sm", active ? "bg-brand-600" : "bg-transparent")} />
            <span className="relative">
              <item.icon className="size-6" strokeWidth={active ? 2 : 1.7} />
              {item.href === "/admin/pesanan" && pendingOrders > 0 ? (
                <span className="absolute -top-1 -right-3 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-error px-1 text-[11px] leading-none font-bold text-white">
                  {pendingOrders}
                </span>
              ) : null}
            </span>
            {item.label}
          </Link>
        );
      })}
      <button type="button" onClick={onMenu} className={tab(false)}>
        <span className="mb-[3px] h-[3px] w-6 rounded-sm bg-transparent" />
        <MenuIcon className="size-6" strokeWidth={1.7} />
        Menu
      </button>
    </nav>
  );
}

/** Rangka panel selama sesi dicek di server. Isi halamannya belum diketahui, jadi hanya spinner. */
export function AdminShellSkeleton() {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <AdminSidebar pathname="" />
      <div className="flex flex-1 flex-col lg:min-w-0">
        <div className="h-[60px] shrink-0 bg-gradient-to-b from-brand-900 to-brand-700 lg:h-[68px] lg:border-b lg:border-ink-200 lg:bg-none lg:bg-white" />
        <div className="flex flex-1 items-center justify-center text-ink-500">
          <Spinner className="size-6" />
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  user,
  children,
}: {
  user: AdminShellUser;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const { awaiting, counts } = useAdminCounts();
  const isRoot = ROOT_PATHS.includes(pathname);
  const showNav = !NAV_HIDDEN.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p));

  useEffect(() => {
    let sx: number | null = null;
    let sy = 0;
    const left = () => Math.max(0, (window.innerWidth - 430) / 2);
    const start = (e: TouchEvent) => {
      const x = e.touches[0].clientX;
      sx = x >= left() && x - left() <= 28 ? x : null;
      sy = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (dx < 70 || Math.abs(dy) > dx) return;
      if (isRoot) setOpen(true);
      else router.back();
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [isRoot, router]);

  return (
    <MenuContext.Provider value={() => setOpen(true)}>
      <div data-admin-shell className="flex flex-1 flex-col lg:flex-row">
        <AdminSidebar pathname={pathname} user={user} counts={counts} />
        <main className={cn("flex flex-1 flex-col lg:min-w-0 lg:pb-0", showNav && "pb-[68px]")}>{children}</main>
      </div>
      {showNav ? <AdminBottomNav pendingOrders={awaiting} onMenu={() => setOpen(true)} /> : null}
      <AdminDrawer open={open} onOpenChange={setOpen} user={user} counts={counts} />
      <PullToRefresh />
    </MenuContext.Provider>
  );
}
