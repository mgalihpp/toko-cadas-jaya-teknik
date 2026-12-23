"use client";

import Link from "next/link";
import { LoadError } from "@/features/catalog/components/load-error";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <header className="hidden h-20 shrink-0 items-center bg-gradient-to-b from-brand-700 to-brand-600 lg:flex">
        <div className="mx-auto w-full max-w-[1200px] px-6 xl:px-0">
          <Link href="/" aria-label="Cadas Jaya Teknik, ke beranda" className="inline-flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="size-[76px]" />
          </Link>
        </div>
      </header>
      <LoadError title="Cadas Jaya Teknik" onRetry={retry} />
    </>
  );
}
