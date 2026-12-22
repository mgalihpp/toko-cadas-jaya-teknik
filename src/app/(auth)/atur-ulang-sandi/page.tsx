import type { Metadata } from "next";
import { ResetPasswordPage } from "@/features/auth/server";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi | Cadas Jaya Teknik",
  referrer: "no-referrer",
};

export default function Page({ searchParams }: PageProps<"/atur-ulang-sandi">) {
  return <ResetPasswordPage searchParams={searchParams} />;
}
