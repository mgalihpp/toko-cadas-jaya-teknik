import type { Metadata } from "next";
import { ForgotPasswordPage } from "@/features/auth/server";

export const metadata: Metadata = { title: "Lupa Kata Sandi | Cadas Jaya Teknik" };

export default function Page({ searchParams }: PageProps<"/lupa-sandi">) {
  return <ForgotPasswordPage searchParams={searchParams} />;
}
