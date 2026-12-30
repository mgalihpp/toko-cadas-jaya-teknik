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
    <AuthSplit photo>
      <AuthMobileHeader />
      <Suspense fallback={<LoginSkeleton />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit photo>
      <AuthMobileHeader />
      <Suspense fallback={<RegisterSkeleton />}>
        <RegisterGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit>
      <AuthMobileHeader />
      <Suspense fallback={<ForgotPasswordSkeleton />}>
        <ForgotPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthSplit>
      <AuthMobileHeader />
      <Suspense fallback={<ResetPasswordSkeleton />}>
        <ResetPasswordGate searchParams={searchParams} />
      </Suspense>
    </AuthSplit>
  );
}

export function AdminLoginPage() {
  return (
    <div className="flex flex-1 flex-col lg:items-center lg:justify-center lg:py-10">
      <div className="flex w-full flex-1 flex-col lg:w-full lg:max-w-[460px] lg:flex-none lg:leading-[1.35]">
        <Suspense fallback={<AdminLoginSkeleton />}>
          <AdminLoginGate />
        </Suspense>
      </div>
    </div>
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
