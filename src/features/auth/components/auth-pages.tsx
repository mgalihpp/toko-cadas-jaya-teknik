import { Suspense } from "react";
import { safeNextPath } from "../lib";
import { redirectIfAdmin, redirectIfSignedIn } from "../session";
import { AdminLoginForm } from "./admin-login-form";
import { AuthMobileHeader } from "./auth-shell";
import {
  AdminLoginSkeleton,
  ForgotPasswordSkeleton,
  LoginSkeleton,
  RegisterSkeleton,
  ResetPasswordSkeleton,
} from "./auth-skeletons";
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
      <Suspense fallback={<LoginSkeleton />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store" photo>
      <AuthMobileHeader />
      <Suspense fallback={<RegisterSkeleton />}>
        <RegisterGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store">
      <AuthMobileHeader />
      <Suspense fallback={<ForgotPasswordSkeleton />}>
        <ForgotPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit panel="store">
      <AuthMobileHeader />
      <Suspense fallback={<ResetPasswordSkeleton />}>
        <ResetPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function AdminLoginPage() {
  return (
    <AuthSplit panel="admin">
      <Suspense fallback={<AdminLoginSkeleton />}>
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
