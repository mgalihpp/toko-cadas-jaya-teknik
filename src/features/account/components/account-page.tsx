"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BellIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  HeartIcon,
  LogOutIcon,
  PackageIcon,
  PhoneIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { CartButton } from "@/components/mobile/header-buttons";
import { MLink } from "@/components/mobile/m-button";
import { SkeletonText } from "@/components/ui/skeleton";
import { useIsCustomer } from "@/features/cart";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useLogout } from "../hooks/use-logout";
import { AccountLayout, accountCardClass } from "./account-layout";

const STATUS_LINKS: {
  tab: string;
  label: string;
  icon: LucideIcon;
  statuses: string[];
}[] = [
  { tab: "belum-bayar", label: "Belum bayar", icon: WalletIcon, statuses: ["menunggu_pembayaran"] },
  { tab: "menunggu-konfirmasi", label: "Menunggu konfirmasi", icon: ClockIcon, statuses: ["menunggu_konfirmasi"] },
  { tab: "diproses", label: "Diproses", icon: PackageIcon, statuses: ["dibayar", "diproses"] },
  { tab: "selesai", label: "Selesai", icon: CheckIcon, statuses: ["selesai"] },
];

function MenuRow({
  href,
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  href?: string;
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const content = (
    <>
      <Icon className="size-[22px] text-brand-700" strokeWidth={2} />
      <span className="flex-1 text-left text-[15px] font-medium text-ink-900">{label}</span>
      <ChevronRightIcon className="size-[18px] text-ink-500" strokeWidth={2} />
    </>
  );
  const cls = "flex w-full items-center gap-3.5 border-b border-ink-200 bg-white px-4 py-3.5";
  return href ? (
    <Link href={href} className={cls}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} disabled={disabled} className={cls}>
      {content}
    </button>
  );
}

function DesktopRow({
  href,
  icon: Icon,
  label,
  note,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  note: string;
}) {
  return (
    <Link href={href} className="group flex items-center gap-3.5 border-b border-ink-200 py-3.5 last:border-0">
      <Icon className="size-[22px] text-brand-700" strokeWidth={1.8} aria-hidden />
      <span className="flex flex-1 flex-col gap-0.5 leading-[1.35]">
        <span className="text-sm font-medium text-ink-900 group-hover:text-brand-600">{label}</span>
        <span className="text-xs text-ink-500">{note}</span>
      </span>
      <ChevronRightIcon className="size-[18px] text-ink-500" strokeWidth={2} aria-hidden />
    </Link>
  );
}

export function AccountPage() {
  const trpc = useTRPC();
  const logout = useLogout();
  const { session, isPending: sessionPending, isCustomer } = useIsCustomer();
  const { data: orders } = useQuery(trpc.orders.list.queryOptions(undefined, { enabled: isCustomer }));
  const count = (statuses: string[]) => orders?.filter((o) => statuses.includes(o.status)).length ?? 0;

  return (
    <AccountLayout title="Profil" active="profil">
      <div className="flex flex-col gap-3.5 bg-gradient-to-b from-brand-700 to-brand-500 px-4 pt-[18px] pb-14 lg:hidden">
        <div className="flex items-center justify-end gap-1">
          <CartButton tone="light" />
        </div>
        <div className="flex items-center gap-3.5">
          <span className="flex size-[60px] shrink-0 items-center justify-center rounded-full bg-white">
            <UserIcon className="size-8 text-brand-600" strokeWidth={2} />
          </span>
          {session ? (
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-lg font-bold text-white">{session.user.name}</p>
              <p className="truncate text-[13px] text-[#CFE4F6]">{session.user.email}</p>
            </div>
          ) : sessionPending ? (
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 opacity-40">
              <SkeletonText className="text-lg" bar="w-32" />
              <SkeletonText className="text-[13px]" bar="w-44" />
            </div>
          ) : (
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-lg font-bold text-white">Halo, Pengunjung</p>
              <p className="text-[13px] text-[#CFE4F6]">Masuk untuk melihat pesananmu</p>
            </div>
          )}
        </div>
      </div>

      <section className={cn("mb-3.5 hidden flex-col gap-3 lg:flex", accountCardClass)}>
        <h2 className="text-[17px] leading-[1.35] font-bold text-ink-900">Data akun</h2>
        {session ? (
          <dl className="flex flex-col gap-3 text-sm leading-[1.35]">
            <div className="flex items-center gap-2">
              <dt className="flex-1 text-ink-500">Nama</dt>
              <dd className="font-medium text-ink-900">{session.user.name}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="flex-1 text-ink-500">Email</dt>
              <dd className="font-medium text-ink-900">{session.user.email}</dd>
            </div>
          </dl>
        ) : sessionPending ? (
          <div className="flex flex-col gap-3 text-sm leading-[1.35]">
            {[
              { label: "Nama", bar: "w-28" },
              { label: "Email", bar: "w-44" },
            ].map(({ label, bar }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="flex-1 text-ink-500">{label}</span>
                <SkeletonText bar={bar} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <p className="flex-1 text-sm text-ink-500">Masuk untuk melihat pesanan dan favoritmu.</p>
            <MLink href="/masuk?next=/saya" className="h-[42px] px-5 text-sm">
              Masuk atau daftar
            </MLink>
          </div>
        )}
      </section>

      <div className="relative z-10 mx-3 -mt-11 rounded-[14px] bg-white px-3 py-3.5 shadow-[0_8px_24px_rgba(10,40,70,.16)] lg:mx-0 lg:mt-0 lg:rounded-[12px] lg:border lg:border-ink-200 lg:p-5 lg:shadow-none">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">Pesanan saya</h2>
          <Link href="/pesanan" className="text-[13px] font-bold text-brand-600 lg:hover:underline">
            Lihat riwayat
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-1.5 pt-3 lg:gap-3.5 lg:pt-3.5">
          {STATUS_LINKS.map(({ tab, label, icon: Icon, statuses }) => {
            const n = count(statuses);
            return (
              <Link
                key={tab}
                href={`/pesanan?tab=${tab}`}
                className="flex flex-col items-center gap-1.5 lg:gap-2.5 lg:rounded-[10px] lg:border lg:border-ink-200 lg:px-2 lg:py-4 lg:hover:border-brand-600"
              >
                <span className="relative">
                  <Icon className="size-7 text-brand-700" strokeWidth={1.8} />
                  {n > 0 ? (
                    <span className="absolute -top-1.5 -right-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-yellow text-[11px] font-bold text-ink-900">
                      {n}
                    </span>
                  ) : null}
                </span>
                <span className="text-center text-xs font-medium text-ink-900 lg:text-sm">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <nav aria-label="Info akun" className={cn("mt-3.5 hidden flex-col lg:flex", accountCardClass, "lg:py-2")}>
        <DesktopRow href="/notifikasi" icon={BellIcon} label="Notifikasi" note="Kabar pembayaran, pesanan, dan info toko" />
        <DesktopRow
          href="/privasi"
          icon={ShieldCheckIcon}
          label="Kebijakan privasi"
          note="Data yang kami simpan dan cara kami memakainya"
        />
      </nav>

      <div className="flex flex-col lg:hidden">
        <div className="h-3" />
        <MenuRow href="/favorit" icon={HeartIcon} label="Favorit saya" />
        <MenuRow href="/pesanan" icon={ReceiptTextIcon} label="Riwayat pesanan" />
        <MenuRow href="/kontak" icon={PhoneIcon} label="Kontak dan lokasi toko" />
        <MenuRow href="/privasi" icon={ShieldCheckIcon} label="Kebijakan privasi" />
        {session || sessionPending ? (
          <MenuRow icon={LogOutIcon} label="Keluar" onClick={logout} disabled={sessionPending} />
        ) : (
          <div className="flex flex-col gap-2.5 p-4">
            <MLink href="/masuk?next=/saya" size="lg" block>
              Masuk atau daftar
            </MLink>
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
