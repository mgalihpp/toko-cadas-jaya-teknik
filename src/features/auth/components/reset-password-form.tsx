"use client";

import { CircleCheckIcon, LockIcon } from "lucide-react";
import { useState } from "react";
import { MButton, MLink } from "@/components/mobile/m-button";
import { authClient } from "@/lib/auth-client";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { authErrorMessage } from "../lib";
import { fieldErrorsOf, resetPasswordSchema, type FieldErrors, type ResetPasswordInput } from "../schemas";
import { AuthField } from "./auth-field";
import { AuthBanner, AuthDesktopTitle } from "./auth-shell";
import { PasswordStrength } from "./password-strength";

export function ResetPasswordForm({ token }: { token: string | null }) {
  const [values, setValues] = useState<ResetPasswordInput>({ password: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors<ResetPasswordInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [tokenInvalid, setTokenInvalid] = useState(!token);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const scrollToError = useScrollToFormError();

  function setField(field: keyof ResetPasswordInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setFormError(null);
    const parsed = resetPasswordSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsOf(parsed.error));
      scrollToError();
      return;
    }
    setPending(true);
    const { error } = await authClient.resetPassword({ newPassword: parsed.data.password, token });
    setPending(false);
    if (error) {
      if (error.code === "INVALID_TOKEN") setTokenInvalid(true);
      else setFormError(authErrorMessage(error));
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col gap-3.5 px-4 py-5 lg:gap-4 lg:p-0">
        <AuthDesktopTitle>Buat kata sandi baru</AuthDesktopTitle>
        <AuthBanner tone="info" icon={CircleCheckIcon} title="Kata sandi diperbarui">
          Masuk lagi dengan kata sandi baru. Demi keamanan, akunmu sudah keluar dari semua perangkat.
        </AuthBanner>
        <MLink href="/masuk" size="lg" block className="lg:h-[52px]">
          Masuk sekarang
        </MLink>
      </div>
    );
  }

  if (tokenInvalid) {
    return (
      <div className="flex flex-col gap-3.5 px-4 py-5 lg:gap-4 lg:p-0">
        <AuthDesktopTitle>Buat kata sandi baru</AuthDesktopTitle>
        <AuthBanner tone="error" title="Tautan tidak berlaku">
          Tautan ini tidak berlaku, sudah dipakai, atau kedaluwarsa. Minta tautan baru untuk mengatur kata sandi.
        </AuthBanner>
        <MLink href="/lupa-sandi" size="lg" block className="lg:h-[52px]">
          Minta tautan baru
        </MLink>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5 px-4 py-5 lg:gap-4 lg:p-0">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-bold text-ink-900 lg:text-[30px] lg:leading-[1.35]">Buat kata sandi baru</h1>
        <p className="text-sm text-ink-500">Pakai minimal 8 karakter dan pilih kata sandi yang belum pernah kamu gunakan.</p>
      </div>
      {formError ? (
        <AuthBanner tone="error" title="Gagal menyimpan">
          {formError}
        </AuthBanner>
      ) : null}
      <AuthField
        id="password"
        label="Kata sandi baru"
        icon={LockIcon}
        type="password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        value={values.password}
        onValueChange={(value) => setField("password", value)}
        error={errors.password}
        disabled={pending}
      />
      <PasswordStrength password={values.password} />
      <AuthField
        id="confirm"
        label="Ulangi kata sandi baru"
        icon={LockIcon}
        type="password"
        autoComplete="new-password"
        placeholder="Ketik ulang kata sandi"
        value={values.confirm}
        onValueChange={(value) => setField("confirm", value)}
        error={errors.confirm}
        disabled={pending}
      />
      <MButton type="submit" size="lg" block loading={pending} className="lg:h-[52px]">
        {pending ? "Menyimpan…" : "Simpan kata sandi"}
      </MButton>
    </form>
  );
}
