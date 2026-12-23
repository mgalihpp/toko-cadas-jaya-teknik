"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, InfoIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { toast } from "sonner";
import { panelClass } from "@/components/desktop/admin-ui";
import { MButton } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import type { CategoryIconKey } from "@/lib/category-icon-keys";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { categoryNameSchema } from "../schemas";
import { autoSlug, cleanSlugTyping, slugToSubmit } from "../slug";

export type EditableCategory = { id: string; name: string; slug: string; icon: string | null };

const box = (bad: boolean) =>
  cn(
    "h-12 w-full rounded-[10px] bg-white px-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-500",
    bad ? "border-2 border-error" : "border-[1.5px] border-ink-200 focus:border-2 focus:border-brand-600",
  );

export function CategoryForm({
  category,
  nameRef,
  autoFocus,
}: {
  /** Kosong berarti menambah kategori baru. */
  category?: EditableCategory;
  nameRef?: React.Ref<HTMLInputElement>;
  autoFocus?: boolean;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState(category?.name ?? "");
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const [icon, setIcon] = useState<CategoryIconKey | null>(
    category?.icon && category.icon in CATEGORY_ICONS ? (category.icon as CategoryIconKey) : null,
  );
  const [error, setError] = useState<string>();
  const fieldId = useId();
  const scrollToError = useScrollToFormError();

  const options = {
    onSuccess: async () => {
      toast.success(category ? "Kategori diperbarui" : "Kategori ditambahkan");
      if (!category) {
        setName("");
        setIcon(null);
      }
      setTypedSlug(null);
      await Promise.all([
        queryClient.invalidateQueries(trpc.admin.categories.pathFilter()),
        queryClient.invalidateQueries(trpc.admin.products.pathFilter()),
        queryClient.invalidateQueries(trpc.catalog.pathFilter()),
      ]);
      router.push("/admin/kategori");
    },
    onError: (e: { message: string }) => {
      setError(e.message);
      scrollToError();
    },
  };
  const create = useMutation(trpc.admin.categories.create.mutationOptions(options));
  const update = useMutation(trpc.admin.categories.update.mutationOptions(options));
  const pending = create.isPending || update.isPending;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = categoryNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      scrollToError();
      return;
    }
    const values = { name: parsed.data, icon, slug: slugToSubmit(typedSlug, name, category) };
    if (category) update.mutate({ id: category.id, ...values });
    else create.mutate(values);
  }

  const slugError = Boolean(error?.startsWith("Slug"));
  const nameError = Boolean(error) && !slugError;
  const nameId = `${fieldId}-name`;
  const slugId = `${fieldId}-slug`;
  const errorId = `${fieldId}-error`;
  const errorText = (
    <p id={errorId} data-form-error className="text-xs font-medium text-error">
      {error}
    </p>
  );

  return (
    <form
      onSubmit={onSubmit}
      className={cn("flex flex-1 flex-col pb-[76px] lg:gap-3.5", panelClass)}
      noValidate
    >
      <h2 className="hidden text-[17px] leading-[1.35] font-bold text-ink-900 lg:block">
        {category ? "Ubah kategori" : "Tambah kategori"}
      </h2>
      <section className="flex flex-col gap-3 bg-white p-3 lg:gap-3.5 lg:p-0">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="text-[13px] font-medium text-ink-900 lg:leading-[1.35]">
            Nama kategori
          </label>
          <input
            ref={nameRef}
            id={nameId}
            autoFocus={autoFocus}
            value={name}
            placeholder="Contoh: Gergaji Mesin"
            onChange={(e) => {
              setName(e.target.value);
              setError(undefined);
            }}
            aria-invalid={nameError}
            aria-describedby={nameError ? errorId : undefined}
            className={box(nameError)}
          />
          {nameError ? (
            errorText
          ) : (
            <p className="text-xs font-medium text-ink-500 lg:hidden">Muncul di menu dan filter katalog</p>
          )}
        </div>
        <div className={cn("flex-col gap-1.5 lg:flex", slugError ? "flex" : "hidden")}>
          <label htmlFor={slugId} className="text-[13px] font-medium text-ink-900 lg:leading-[1.35]">
            Slug
          </label>
          <input
            id={slugId}
            value={typedSlug ?? autoSlug(name, category)}
            placeholder="gergaji-mesin"
            spellCheck={false}
            autoCapitalize="none"
            onChange={(e) => {
              setTypedSlug(cleanSlugTyping(e.target.value));
              setError(undefined);
            }}
            onBlur={() => {
              if (typedSlug !== null) setTypedSlug(typedSlug.replace(/^-+|-+$/g, "") || null);
            }}
            aria-invalid={slugError}
            aria-describedby={slugError ? errorId : undefined}
            className={box(slugError)}
          />
          {slugError ? errorText : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <span id={`${fieldId}-icon`} className="text-[13px] font-medium text-ink-900 lg:leading-[1.35]">
            Ikon
          </span>
          <div
            role="radiogroup"
            aria-labelledby={`${fieldId}-icon`}
            className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-1.5"
          >
            {(Object.entries(CATEGORY_ICONS) as [CategoryIconKey, (typeof CATEGORY_ICONS)[CategoryIconKey]][]).map(
              ([key, { label, Icon }]) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={icon === key}
                  aria-label={label}
                  title={label}
                  onClick={() => setIcon(icon === key ? null : key)}
                  className={cn(
                    "flex h-[52px] items-center justify-center rounded-xl border-[1.5px] lg:h-10 lg:rounded-[10px]",
                    icon === key
                      ? "border-brand-600 bg-brand-100 text-brand-700"
                      : "border-ink-200 bg-white text-ink-700 lg:hover:border-brand-600",
                  )}
                >
                  <Icon className="size-6 lg:size-5" strokeWidth={1.8} />
                </button>
              ),
            )}
          </div>
          <p className="text-xs font-medium text-ink-500">
            <span className="lg:hidden">Ketuk</span>
            <span className="hidden lg:inline">Klik</span> lagi untuk memilih ikon berdasarkan nama kategori
          </p>
        </div>
      </section>
      <StickyBar>
        <MButton
          variant="outline"
          size="lg"
          block
          className="lg:hidden"
          onClick={() => router.push("/admin/kategori")}
        >
          Batal
        </MButton>
        <MButton type="submit" size="lg" block loading={pending} className="lg:h-12">
          <CheckIcon className="size-[18px]" />
          <span>
            Simpan<span className="hidden lg:inline"> kategori</span>
          </span>
        </MButton>
      </StickyBar>
      <div className="hidden items-start gap-2.5 rounded-[10px] border border-brand-200 bg-brand-50 p-3 lg:flex">
        <InfoIcon className="size-5 shrink-0 text-brand-700" strokeWidth={2} />
        <p className="text-[13px] leading-[1.35] text-ink-900">
          Kategori yang masih dipakai produk tidak bisa dihapus. Pindahkan produknya dulu.
        </p>
      </div>
    </form>
  );
}
