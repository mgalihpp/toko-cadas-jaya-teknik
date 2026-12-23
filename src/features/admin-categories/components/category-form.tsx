"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, FolderIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { adminContentClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { CategoryGlyph } from "@/components/shared/category-glyph";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { CATEGORY_ICON_KEYS, type CategoryIconKey } from "@/lib/category-icon-keys";
import { CATEGORY_ICON_LABELS, isCategoryIconKey } from "@/lib/category-icons";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { categoryNameSchema } from "../schemas";
import { autoSlug, cleanSlugTyping, slugToSubmit } from "../slug";

type EditableCategory = { id: string; name: string; slug: string; icon: string | null };

const box = (bad: boolean) =>
  cn(
    "h-12 w-full rounded-[10px] bg-white px-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-500",
    bad ? "border-2 border-error" : "border-[1.5px] border-ink-200 focus:border-2 focus:border-brand-600",
  );

const contentClass = cn("flex flex-1 flex-col", adminContentClass);
/** Di HP semua isian ada di satu kotak putih, di desktop terbagi dua panel seperti form produk. */
const formGrid =
  "flex flex-col gap-3 bg-white p-3 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-5 lg:bg-transparent lg:p-0 xl:grid-cols-[minmax(0,1fr)_420px]";
const sectionClass = cn("flex flex-col gap-3 lg:gap-3.5", panelClass);
const sectionTitleClass = "text-[17px] leading-[1.35] font-bold text-ink-900";
const iconTitleClass = "text-[13px] font-medium text-ink-900 lg:text-[17px] lg:leading-[1.35] lg:font-bold";
const labelClass = "text-[13px] font-medium text-ink-900 lg:leading-[1.35]";
const iconGridClass = "grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-1.5";
const iconTileClass = "flex h-[52px] items-center justify-center rounded-xl border-[1.5px] lg:h-10 lg:rounded-[10px]";
const iconGlyphClass = "size-8 lg:size-7";

const nameHint = <p className="text-xs font-medium text-ink-500 lg:hidden">Muncul di menu dan filter katalog</p>;
const iconHint = (
  <p className="text-xs font-medium text-ink-500">
    <span className="lg:hidden">Ketuk</span>
    <span className="hidden lg:inline">Klik</span> lagi untuk memilih ikon berdasarkan nama kategori
  </p>
);
function FormBar({ pending, disabled }: { pending?: boolean; disabled?: boolean }) {
  return (
    <StickyBar className="lg:justify-end lg:gap-3">
      <MLink href="/admin/kategori" variant="outline" size="lg" block className="lg:w-[140px]">
        Batal
      </MLink>
      <MButton type="submit" size="lg" block loading={pending} disabled={disabled} className="lg:w-[200px]">
        {pending ? null : <CheckIcon className="size-[18px]" />}
        Simpan kategori
      </MButton>
    </StickyBar>
  );
}

function CategoryPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <AdminHeader title={title} backHref="/admin/kategori" />
      {children}
    </div>
  );
}

/** Next menyimpan state halaman yang ditinggalkan, jadi isian yang batal disimpan dibuang saat pergi. */
function useVisit() {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((n) => n + 1), []);
  return visit;
}

export function CategoryCreateForm() {
  return <CategoryForm key={useVisit()} />;
}

export function CategoryEditForm({ id }: { id: string }) {
  const trpc = useTRPC();
  const categories = useQuery(trpc.admin.categories.list.queryOptions());
  const visit = useVisit();

  if (categories.isError) {
    return (
      <CategoryPage title="Ubah kategori">
        <ErrorState description={categories.error.message} onRetry={() => categories.refetch()} />
      </CategoryPage>
    );
  }
  if (!categories.data) return <CategoryFormSkeleton />;

  const category = categories.data.find((c) => c.id === id);
  if (!category) {
    return (
      <CategoryPage title="Ubah kategori">
        <EmptyState
          icon={FolderIcon}
          title="Kategori tidak ditemukan"
          description="Kategori ini mungkin sudah dihapus."
          action={
            <MLink href="/admin/kategori" variant="secondary" className="h-[46px] px-6">
              Kembali ke kategori
            </MLink>
          }
        />
      </CategoryPage>
    );
  }
  return <CategoryForm key={visit} category={category} />;
}

export function CategoryFormSkeleton() {
  const input = (bar: string) => (
    <div className={cn(box(false), "flex items-center")}>
      <SkeletonText className="flex-1" bar={bar} />
    </div>
  );
  return (
    <CategoryPage title="Ubah kategori">
      <div role="status" className={contentClass}>
        <span className="sr-only">Memuat kategori</span>
        <div className={formGrid}>
          <section className={sectionClass}>
            <h2 className={cn("hidden lg:block", sectionTitleClass)}>Informasi kategori</h2>
            <div className="flex flex-col gap-1.5">
              <p className={labelClass}>Nama kategori</p>
              {input("w-28")}
              {nameHint}
            </div>
            <div className="hidden flex-col gap-1.5 lg:flex">
              <p className={labelClass}>Slug</p>
              {input("w-24")}
            </div>
          </section>
          <section className={cn(sectionClass, "gap-1.5")}>
            <h2 className={iconTitleClass}>Ikon</h2>
            <div className={iconGridClass}>
              {CATEGORY_ICON_KEYS.map((key) => (
                <span key={key} className={cn(iconTileClass, "border-ink-200 bg-white")}>
                  <Skeleton className={iconGlyphClass} />
                </span>
              ))}
            </div>
            {iconHint}
          </section>
        </div>
        <FormBar disabled />
      </div>
    </CategoryPage>
  );
}

/** `category` kosong berarti menambah kategori baru. */
function CategoryForm({ category }: { category?: EditableCategory }) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState(category?.name ?? "");
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const [icon, setIcon] = useState<CategoryIconKey | null>(
    isCategoryIconKey(category?.icon) ? category.icon : null,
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
    <CategoryPage title={category ? "Ubah kategori" : "Tambah kategori"}>
      <form onSubmit={onSubmit} className={contentClass} noValidate>
        <div className={formGrid}>
          <section className={sectionClass}>
            <h2 className={cn("hidden lg:block", sectionTitleClass)}>Informasi kategori</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={nameId} className={labelClass}>
                Nama kategori
              </label>
              <input
                id={nameId}
                autoFocus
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
              {nameError ? errorText : nameHint}
            </div>
            <div className={cn("flex-col gap-1.5 lg:flex", slugError ? "flex" : "hidden")}>
              <label htmlFor={slugId} className={labelClass}>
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
          </section>
          <section className={cn(sectionClass, "gap-1.5")}>
            <h2 id={`${fieldId}-icon`} className={iconTitleClass}>
              Ikon
            </h2>
            <div
              role="radiogroup"
              aria-labelledby={`${fieldId}-icon`}
              className={iconGridClass}
            >
              {CATEGORY_ICON_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={icon === key}
                  aria-label={CATEGORY_ICON_LABELS[key]}
                  title={CATEGORY_ICON_LABELS[key]}
                  onClick={() => setIcon(icon === key ? null : key)}
                  className={cn(
                    iconTileClass,
                    icon === key
                      ? "border-brand-600 bg-brand-100 text-brand-700"
                      : "border-ink-200 bg-white text-ink-700 lg:hover:border-brand-600",
                  )}
                >
                  <CategoryGlyph name={key} className={iconGlyphClass} />
                </button>
              ))}
            </div>
            {iconHint}
          </section>
        </div>
        <FormBar pending={pending} />
      </form>
    </CategoryPage>
  );
}
