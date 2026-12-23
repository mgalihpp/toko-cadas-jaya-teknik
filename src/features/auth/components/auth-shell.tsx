import { ArrowLeftIcon, ShieldCheckIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/*
 * Bagian formulir yang tidak bergantung data ada di berkas ini,
 * supaya formulir asli dan kerangkanya selalu berukuran sama.
 */

export const authFormClass = "flex flex-col gap-3.5 px-4 py-5 lg:gap-4 lg:p-0";
export const adminFormClass =
  "relative z-10 mx-4 -mt-6 flex flex-col gap-3.5 rounded-2xl bg-white p-[18px] shadow-[0_8px_24px_rgba(10,40,70,.14)] lg:mx-0 lg:mt-0 lg:gap-4 lg:rounded-none lg:p-0 lg:shadow-none";
export const authLabelClass = "text-[13px] font-medium text-ink-900";
export const authInputClass = "flex h-12 items-center gap-2 rounded-[10px] bg-white px-3";
export const authHintClass = "text-xs font-medium text-ink-500";

export const FORGOT_INTRO = "Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.";
export const RESET_INTRO = "Pakai minimal 8 karakter dan pilih kata sandi yang belum pernah kamu gunakan.";

/** Judul formulir yang di HP tidak ada karena tab sudah menjelaskannya. */
export function AuthDesktopTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="hidden text-[30px] leading-[1.35] font-bold text-ink-900 lg:block">{children}</h1>;
}

/** Kepala biru di atas formulir versi HP. Di desktop perannya diambil panel kiri `AuthSplit`. */
export function AuthMobileHeader() {
  return (
    <div className="flex flex-col gap-1.5 bg-gradient-to-b from-brand-700 to-brand-500 px-5 pt-7 pb-10 lg:hidden">
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="size-9" />
        </span>
        <p className="text-xl font-bold text-white">Cadas Jaya Teknik</p>
      </div>
      <p className="text-sm text-[#CFE4F6]">Jual alat dan mesin teknik, baru maupun bekas.</p>
    </div>
  );
}

export function AuthTabs({ active, next }: { active: "masuk" | "daftar"; next: string }) {
  const suffix = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
  const tab = (isActive: boolean) =>
    cn(
      "flex h-11 flex-1 items-center justify-center rounded-[9px] text-[15px] font-bold lg:h-[46px]",
      isActive ? "bg-brand-600 text-white" : "text-ink-500",
    );
  return (
    <div className="relative z-10 mx-4 -mt-[22px] flex rounded-xl bg-white p-1 shadow-[0_4px_14px_rgba(10,40,70,.12)] lg:mx-0 lg:mt-0 lg:rounded-[12px] lg:bg-ink-50 lg:shadow-none">
      <Link
        href={`/masuk${suffix}`}
        className={tab(active === "masuk")}
        aria-current={active === "masuk" ? "page" : undefined}
      >
        Masuk
      </Link>
      <Link
        href={`/daftar${suffix}`}
        className={tab(active === "daftar")}
        aria-current={active === "daftar" ? "page" : undefined}
      >
        Daftar
      </Link>
    </div>
  );
}

export function AuthBanner({
  tone,
  title,
  children,
  icon: Icon = TriangleAlertIcon,
  className,
}: {
  tone: "info" | "error";
  title?: string;
  children: React.ReactNode;
  icon?: typeof TriangleAlertIcon;
  className?: string;
}) {
  const palette =
    tone === "error"
      ? "border-error-border bg-error-soft text-error lg:animate-[cjt-shake_.4s_ease-in-out]"
      : "border-info-border bg-info-soft text-brand-700";
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("flex items-start gap-2.5 rounded-[10px] border p-3", palette, className)}
    >
      <Icon className="size-5 shrink-0" strokeWidth={2} />
      <div className="flex flex-col gap-0.5">
        {title ? <p className="text-sm font-bold">{title}</p> : null}
        <p className="text-[13px] text-ink-900">{children}</p>
      </div>
    </div>
  );
}

export function AuthFootnote() {
  return (
    <p className="text-center text-xs text-ink-500">
      Dengan melanjutkan, kamu menyetujui{" "}
      <Link href="/privasi" className="font-medium text-brand-600">
        kebijakan privasi
      </Link>{" "}
      Cadas Jaya Teknik.
    </p>
  );
}

export function AuthIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-lg font-bold text-ink-900 lg:text-[30px] lg:leading-[1.35]">{title}</h1>
      <p className="text-sm text-ink-500">{children}</p>
    </div>
  );
}

export function BackToLogin() {
  return (
    <Link href="/masuk" className="flex items-center justify-center gap-1.5 text-[13px] font-bold text-brand-600">
      <ArrowLeftIcon className="size-4" />
      Kembali ke halaman masuk
    </Link>
  );
}

export function AdminLoginIntro() {
  return (
    <div className="flex flex-col gap-2.5 bg-gradient-to-b from-brand-900 to-brand-600 px-5 pt-14 pb-14 lg:gap-4 lg:bg-none lg:p-0">
      <span className="flex size-[52px] items-center justify-center rounded-[14px] bg-white lg:size-14 lg:rounded-[16px] lg:bg-brand-100">
        <ShieldCheckIcon className="size-7 text-brand-600 lg:size-8" strokeWidth={1.8} />
      </span>
      <h1 className="text-[26px] leading-[1.35] font-bold text-white lg:text-[28px] lg:text-ink-900">
        <span className="lg:hidden">Panel Admin</span>
        <span className="hidden lg:inline">Masuk ke panel admin</span>
      </h1>
      <p className="text-sm text-[#CFE4F6] lg:leading-[1.35] lg:text-ink-500">
        <span className="lg:hidden">Masuk dengan akun pengelola toko.</span>
        <span className="hidden lg:inline">
          Khusus pengelola toko. Halaman admin tidak bisa dibuka tanpa masuk dulu.
        </span>
      </p>
    </div>
  );
}

export function AdminLoginNote() {
  return <p className="text-center text-xs text-ink-500 lg:hidden">Masuk untuk membuka panel admin.</p>;
}
