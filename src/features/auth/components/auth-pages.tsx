import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { safeNextPath } from "../lib";
import { redirectIfAdmin, redirectIfSignedIn } from "../session";
import { AdminLoginForm } from "./admin-login-form";
import { AuthMobileHeader } from "./auth-shell";
import { AuthSplit } from "./auth-split";
import { ForgotPasswordForm } from "./forgot-password-form";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { ResetPasswordForm } from "./reset-password-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store" photo>
      <AuthMobileHeader />
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store" photo>
      <AuthMobileHeader />
      <Suspense fallback={<FormSkeleton fields={4} />}>
        <RegisterGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store">
      <AuthMobileHeader />
      <Suspense fallback={<FormSkeleton fields={1} />}>
        <ForgotPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store">
      <AuthMobileHeader />
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <ResetPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function AdminLoginPage() {
  return (
    <AuthSplit panel="admin">
      <Suspense fallback={<FormSkeleton fields={2} className="hidden lg:flex" />}>
        <AdminLoginGate />
      </Suspense>
    </AuthSplit>
  );
}

async function LoginGate({ searchParams }: { searchParams: SearchParams }) {
  const next = safeNextPath((await searchParams).next);
  await redirectIfSignedIn(next);
  return <LoginForm next={next} />;
}

async function RegisterGate({ searchParams }: { searchParams: SearchParams }) {
  const next = safeNextPath((await searchParams).next);
  await redirectIfSignedIn(next);
  return <RegisterForm next={next} />;
}

function firstParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? null;
}

async function ForgotPasswordGate({ searchParams }: { searchParams: SearchParams }) {
  const email = firstParam((await searchParams).email)?.slice(0, 254) ?? "";
  await redirectIfSignedIn("/");
  return <ForgotPasswordForm initialEmail={email} />;
}

async function ResetPasswordGate({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const token = params.error ? null : firstParam(params.token);
  return <ResetPasswordForm token={token} />;
}

async function AdminLoginGate() {
  await redirectIfAdmin();
  return <AdminLoginForm />;
}

function FormSkeleton({ fields, className }: { fields: number; className?: string }) {
  return (
    <div
      role="status"
      className={cn("flex flex-col gap-3.5 px-4 py-5 lg:gap-4 lg:p-0", className)}
      aria-busy="true"
      aria-label="Memuat formulir"
    >
      <Skeleton className="hidden h-10 w-3/5 lg:block" />
      <Skeleton className="h-11 w-full rounded-xl" />
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-12 w-full rounded-[10px]" />
        </div>
      ))}
      <Skeleton className="h-[50px] w-full rounded-[10px] lg:h-[52px]" />
    </div>
  );
}
