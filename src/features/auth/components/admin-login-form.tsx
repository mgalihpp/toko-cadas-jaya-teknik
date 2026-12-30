"use client";

import { LockIcon, MailIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { authClient } from "@/lib/auth-client";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { authErrorMessage } from "../lib";
import { fieldErrorsOf, loginSchema, type FieldErrors, type LoginInput } from "../schemas";
import { AuthField } from "./auth-field";
import { adminFormClass, adminLoginPanelClass, AdminLoginIntro, AdminLoginNote, AuthBanner } from "./auth-shell";

const NOT_ADMIN = "Akun ini tidak punya akses ke panel admin.";

export function AdminLoginForm() {
  const router = useRouter();
  const [values, setValues] = useState<LoginInput>({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<LoginInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const scrollToError = useScrollToFormError();

  function setField(field: keyof LoginInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function fail(message: string) {
    setPending(false);
    setFormError(message);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsOf(parsed.error));
      scrollToError();
      return;
    }

    setPending(true);
    const { data, error } = await authClient.signIn.email(parsed.data);
    if (error) return fail(authErrorMessage(error));

    if (data.user.role !== "admin") {
      await authClient.signOut();
      return fail(NOT_ADMIN);
    }

    toast.success("Berhasil masuk ke panel");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className={adminLoginPanelClass}>
      <AdminLoginIntro />
      <form
        onSubmit={handleSubmit}
        noValidate
        className={adminFormClass}
      >
        {formError ? (
          <AuthBanner tone="error" title="Gagal masuk">
            {formError}
          </AuthBanner>
        ) : null}
        <AuthField
          id="email"
          label="Email admin"
          icon={MailIcon}
          type="email"
          autoComplete="username"
          inputMode="email"
          placeholder="owner@cadasjaya.id"
          value={values.email}
          onValueChange={(value) => setField("email", value)}
          error={errors.email}
          invalid={Boolean(formError)}
          disabled={pending}
        />
        <AuthField
          id="password"
          label="Kata sandi"
          icon={LockIcon}
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          value={values.password}
          onValueChange={(value) => setField("password", value)}
          error={errors.password}
          invalid={Boolean(formError)}
          disabled={pending}
        />
        <MButton type="submit" size="lg" block loading={pending} className="lg:h-[52px]">
          {pending ? "Memproses…" : "Masuk ke panel"}
        </MButton>
        <AdminLoginNote />
      </form>
    </div>
  );
}
