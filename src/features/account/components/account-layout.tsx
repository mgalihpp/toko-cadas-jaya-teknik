"use client";

import {
  HeartIcon,
  LogInIcon,
  LogOutIcon,
  PhoneIcon,
  ReceiptTextIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumb } from "@/components/desktop/breadcrumb";
import { SkeletonText } from "@/components/ui/skeleton";
import { useIsCustomer } from "@/features/cart";
import { cn } from "@/lib/utils";
import { useLogout } from "../hooks/use-logout";

export type AccountSection = "profil" | "pesanan" | "favorit";

const LINKS: { section?: AccountSection; href: string; label: string; icon: LucideIcon }[] = [
  { section: "profil", href: "/saya", label: "Profil", icon: UserIcon },
  { section: "pesanan", href: "/pesanan", label: "Pesanan saya", icon: ReceiptTextIcon },
  { section: "favorit", href: "/favorit", label: "Favorit", icon: HeartIcon },
  { href: "/kontak", label: "Kontak toko", icon: PhoneIcon },
];

const row = "flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm leading-[1.35]";
const idle = "font-medium text-ink-900 hover:bg-ink-50";
const icon = "size-5 shrink-0";

/** Kartu putih standar di halaman akun dan pesanan, hanya berlaku di desktop. */
export const accountCardClass = "lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white lg:p-5";

function AccountSidebar({ active }: { active?: AccountSection }) {
  const { session, isPending } = useIsCustomer();
  const logout = useLogout();

  return (
    <aside className={cn("hidden w-[280px] shrink-0 flex-col gap-1 lg:flex xl:w-[322px]", accountCardClass)}>
      <div className="mb-2 flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-100">
          <UserIcon className="size-[30px] text-brand-600" strokeWidth={2} aria-hidden />
        </span>
        {isPending ? (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.35]">
            <SkeletonText className="text-[15px]" bar="w-28" />
            <SkeletonText className="text-xs" bar="w-36" />
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-0.5 leading-[1.35]">
            <p className="truncate text-[15px] font-bold text-ink-900">{session?.user.name ?? "Halo, Pengunjung"}</p>
            <p className="truncate text-xs text-ink-500">{session?.user.email ?? "Masuk untuk melihat pesananmu"}</p>
          </div>
        )}
      </div>
      <nav aria-label="Menu akun" className="flex flex-col gap-1">
        {LINKS.map(({ section, href, label, icon: Icon }) => {
          const current = section !== undefined && section === active;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(row, current ? "bg-brand-100 font-bold text-brand-700" : idle)}
            >
              <Icon className={cn(icon, current ? "text-brand-700" : "text-ink-500")} strokeWidth={1.8} aria-hidden />
              {label}
            </Link>
          );
        })}
        {session || isPending ? (
          <button type="button" disabled={isPending} onClick={logout} className={cn(row, idle)}>
            <LogOutIcon className={cn(icon, "text-ink-500")} strokeWidth={1.8} aria-hidden />
            Keluar
          </button>
        ) : (
          <Link href="/masuk" className={cn(row, idle)}>
            <LogInIcon className={cn(icon, "text-ink-500")} strokeWidth={1.8} aria-hidden />
            Masuk
          </Link>
        )}
      </nav>
    </aside>
  );
}

/** Rangka halaman akun: jejak halaman, menu samping, dan judul di desktop. Di HP hanya meneruskan isinya. */
export function AccountLayout({
  title,
  active,
  actions,
  children,
}: {
  title: string;
  active?: AccountSection;
  /** Tombol di kanan judul desktop. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <DesktopBreadcrumb items={[{ label: title }]} />
      <div className="flex flex-1 flex-col lg:flex-none lg:flex-row lg:items-start lg:gap-6">
        <AccountSidebar active={active} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-3.5 hidden items-center gap-3 lg:flex">
            <h1 className="flex-1 text-[26px] leading-[1.35] font-bold text-ink-900">{title}</h1>
            {actions}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
