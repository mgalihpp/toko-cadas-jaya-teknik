import { LockIcon, MailIcon, PhoneIcon, UserIcon, type LucideIcon } from "lucide-react";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  adminFormClass,
  adminLoginPanelClass,
  AdminLoginIntro,
  AdminLoginNote,
  AuthDesktopTitle,
  authFormClass,
  AuthFootnote,
  authHintClass,
  authInputClass,
  AuthIntro,
  authLabelClass,
  AuthTabs,
  BackToLogin,
  FORGOT_INTRO,
  RESET_INTRO,
} from "./auth-shell";

function FieldSkeleton({ label, icon: Icon, hint }: { label: string; icon: LucideIcon; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className={authLabelClass}>{label}</p>
      <div className={cn(authInputClass, "border-[1.5px] border-ink-200")}>
        <Icon className="size-5 shrink-0 text-ink-500" strokeWidth={1.8} />
        <SkeletonText className="flex-1 text-[15px]" bar="w-36" />
      </div>
      {hint ? <p className={authHintClass}>{hint}</p> : null}
    </div>
  );
}

const button = <Skeleton className="h-[50px] w-full rounded-[10px] lg:h-[52px]" />;
const status = (
  <p role="status" className="sr-only">
    Memuat formulir
  </p>
);

export function LoginSkeleton() {
  return (
    <>
      {status}
      <AuthDesktopTitle>Selamat datang</AuthDesktopTitle>
      <AuthTabs active="masuk" next="/" />
      <div className={authFormClass}>
        <FieldSkeleton label="Email" icon={MailIcon} />
        <FieldSkeleton label="Kata sandi" icon={LockIcon} />
        <p className="self-end text-[13px] font-bold text-brand-600">Lupa kata sandi?</p>
        {button}
        <AuthFootnote />
      </div>
    </>
  );
}

export function RegisterSkeleton() {
  return (
    <>
      {status}
      <AuthDesktopTitle>Buat akun baru</AuthDesktopTitle>
      <AuthTabs active="daftar" next="/" />
      <div className={authFormClass}>
        <FieldSkeleton label="Nama lengkap" icon={UserIcon} />
        <FieldSkeleton label="Nomor telepon" icon={PhoneIcon} />
        <FieldSkeleton label="Email" icon={MailIcon} />
        <FieldSkeleton label="Kata sandi" icon={LockIcon} hint="Minimal 8 karakter" />
        {button}
        <AuthFootnote />
      </div>
    </>
  );
}

export function ForgotPasswordSkeleton() {
  return (
    <div className={authFormClass}>
      {status}
      <AuthIntro title="Lupa kata sandi">{FORGOT_INTRO}</AuthIntro>
      <FieldSkeleton label="Email" icon={MailIcon} />
      {button}
      <BackToLogin />
    </div>
  );
}

export function ResetPasswordSkeleton() {
  return (
    <div className={authFormClass}>
      {status}
      <AuthIntro title="Buat kata sandi baru">{RESET_INTRO}</AuthIntro>
      <FieldSkeleton label="Kata sandi baru" icon={LockIcon} />
      <FieldSkeleton label="Ulangi kata sandi baru" icon={LockIcon} />
      {button}
    </div>
  );
}

export function AdminLoginSkeleton() {
  return (
    <div className={adminLoginPanelClass}>
      {status}
      <AdminLoginIntro />
      <div className={adminFormClass}>
        <FieldSkeleton label="Email admin" icon={MailIcon} />
        <FieldSkeleton label="Kata sandi" icon={LockIcon} />
        {button}
        <AdminLoginNote />
      </div>
    </div>
  );
}
