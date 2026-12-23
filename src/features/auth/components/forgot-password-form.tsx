"use client";

import { MailCheckIcon, MailIcon } from "lucide-react";
import { useState } from "react";
import { MButton, MLink } from "@/components/mobile/m-button";
import { authClient } from "@/lib/auth-client";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { authErrorMessage } from "../lib";
import { fieldErrorsOf, forgotPasswordSchema, type FieldErrors, type ForgotPasswordInput } from "../schemas";
import { AuthField } from "./auth-field";
import { AuthBanner, AuthDesktopTitle, AuthIntro, BackToLogin, FORGOT_INTRO, authFormClass } from "./auth-shell";

export function ForgotPasswordForm({ initialEmail = "" }: { initialEmail?: string }) {
  const [values, setValues] = useState<ForgotPasswordInput>({ email: initialEmail });
  const [errors, setErrors] = useState<FieldErrors<ForgotPasswordInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const scrollToError = useScrollToFormError();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const parsed = forgotPasswordSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsOf(parsed.error));
      scrollToError();
      return;
    }
    setPending(true);
    const { error } = await authClient.requestPasswordReset({
      email: parsed.data.email,
      redirectTo: `${window.location.origin}/atur-ulang-sandi`,
    });
    setPending(false);
    if (error) {
      setFormError(authErrorMessage(error));
      return;
    }
    setSentTo(parsed.data.email);
  }

  if (sentTo) {
    return (
      <div className={authFormClass}>
        <AuthDesktopTitle>Lupa kata sandi</AuthDesktopTitle>
        <AuthBanner tone="info" icon={MailCheckIcon} title="Cek email kamu">
          Kalau {sentTo} terdaftar, kami sudah mengirim tautan untuk mengatur ulang kata sandi. Tautan
          berlaku 1 jam. Periksa juga folder spam.
        </AuthBanner>
        <MLink href="/masuk" size="lg" block className="lg:h-[52px]">
          Kembali ke halaman masuk
        </MLink>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="self-center text-[13px] font-bold text-brand-600"
        >
          Kirim ulang atau pakai email lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={authFormClass}>
      <AuthIntro title="Lupa kata sandi">{FORGOT_INTRO}</AuthIntro>
      {formError ? (
        <AuthBanner tone="error" title="Gagal mengirim">
          {formError}
        </AuthBanner>
      ) : null}
      <AuthField
        id="email"
        label="Email"
        icon={MailIcon}
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="nama@email.com"
        value={values.email}
        onValueChange={(value) => {
          setValues({ email: value });
          setErrors({});
        }}
        error={errors.email}
        disabled={pending}
      />
      <MButton type="submit" size="lg" block loading={pending} className="lg:h-[52px]">
        {pending ? "Mengirim…" : "Kirim tautan"}
      </MButton>
      <BackToLogin />
    </form>
  );
}
