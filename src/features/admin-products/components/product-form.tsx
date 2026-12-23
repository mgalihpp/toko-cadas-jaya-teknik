"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";
import { CheckIcon, ChevronDownIcon, FolderPlusIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { adminContentClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useInvalidateProducts } from "../hooks/use-product-mutations";
import {
  MAX_DESCRIPTION,
  productFormSchema,
  type ProductFormErrors,
  type ProductFormValues,
  type SpecRow,
} from "../schemas";
import { DeleteProductDialog } from "./delete-product-dialog";
import { ProductImagesField, ProductImagesSkeleton } from "./product-images-field";
import { ToggleTrack } from "./toggle-track";

/** Kolom kiri membentang di semua baris, kotak kanan bertumpuk mulai dari atas. */
const formGrid =
  "lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-5 lg:gap-y-[18px] xl:grid-cols-[minmax(0,1fr)_420px]";
const leftColumn = "lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:flex lg:flex-col lg:gap-[18px]";
const rightColumn = "lg:col-start-2";

const EMPTY_VALUES: ProductFormValues = {
  name: "",
  sku: "",
  description: "",
  price: "",
  condition: "baru",
  categoryId: "",
  isActive: true,
  stock: "1",
  specs: [],
  images: [],
};

const thousands = new Intl.NumberFormat("id-ID");

function specsToText(rows: SpecRow[]) {
  return rows
    .filter((r) => r.key || r.value)
    .map((r) => `${r.key}: ${r.value}`)
    .join("\n");
}

function textToSpecs(text: string): SpecRow[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf(":");
      return i < 0 ? { key: line, value: "" } : { key: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
    });
}

export function ProductCreateForm() {
  return <ProductForm />;
}

export function ProductEditForm({ id }: { id: string }) {
  const trpc = useTRPC();
  const product = useQuery(trpc.admin.products.byId.queryOptions({ id }));

  if (product.isError) {
    const notFound = product.error.data?.code === "NOT_FOUND";
    return (
      <div className="flex flex-1 flex-col">
        <AdminHeader title="Ubah produk" backHref="/admin/produk" />
        <ErrorState
          title={notFound ? "Produk tidak ditemukan" : "Gagal memuat produk"}
          description={product.error.message}
          onRetry={notFound ? undefined : () => product.refetch()}
        />
      </div>
    );
  }
  if (!product.data) return <ProductFormSkeleton />;

  const p = product.data;
  return (
    <ProductForm
      key={p.id + p.updatedAt.toString()}
      product={{ id: p.id, name: p.name, isActive: p.isActive }}
      initial={{
        name: p.name,
        sku: p.sku ?? "",
        description: p.description,
        price: thousands.format(p.price),
        condition: p.condition,
        categoryId: p.categoryId,
        isActive: p.isActive,
        stock: String(p.stockPhysical),
        specs: Object.entries(p.specs).map(([key, value]) => ({ key, value })),
        images: p.images.map((img) => ({ url: img.url, fileKey: img.fileKey ?? undefined })),
      }}
    />
  );
}

type EditingProduct = { id: string; name: string; isActive: boolean };

function Section({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <section className={cn("flex flex-col gap-3 bg-white p-3", panelClass, "lg:gap-3.5", className)}>
        <h2 className="text-[15px] font-bold text-ink-900 lg:text-[17px] lg:leading-[1.35]">{title}</h2>
        {children}
      </section>
      <div className="h-1.5 shrink-0 lg:hidden" />
    </>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  phoneHint,
  children,
}: {
  id?: string;
  label: string;
  error?: string;
  hint?: string;
  /** Petunjuk yang hanya tampil di HP. */
  phoneHint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-900 lg:leading-[1.35]">
        {label}
      </label>
      {children}
      {error ? (
        <p data-form-error className="flex items-center gap-1 text-xs font-medium text-error">
          <TriangleAlertIcon className="size-3.5" />
          {error}
        </p>
      ) : hint || phoneHint ? (
        <p className={cn("text-xs font-medium text-ink-500 lg:leading-[1.35]", !hint && "lg:hidden")}>{hint ?? phoneHint}</p>
      ) : null}
    </div>
  );
}

const box = (bad?: boolean) =>
  cn(
    "w-full rounded-[10px] bg-white px-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-500",
    bad ? "border-2 border-error" : "border-[1.5px] border-ink-200 focus:border-2 focus:border-brand-600",
  );

const pageClass = "flex flex-1 flex-col pb-[76px] lg:pb-0";
const pairsClass = "contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-4 lg:gap-y-3.5";
const segmentedClass = "flex rounded-[10px] bg-ink-50 p-[3px] lg:w-full lg:max-w-[246px]";
const specsBoxClass = "py-2.5 lg:h-[90px]";
const descriptionBoxClass = "py-2.5 lg:h-[120px]";
const visibilityClass = cn("flex flex-col gap-3 bg-white p-3", panelClass, rightColumn);
const visibilityRowClass = "flex items-center gap-2.5 text-left";

const SKU_HINT = "Opsional. Kosongkan jika tidak punya kode.";
const STOCK_HINT = "Ubah stok lewat menu Stok";
const SPECS_HINT = "Tulis satu spesifikasi per baris, misalnya Daya: 550 W";

function VisibilityText() {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-sm font-bold text-ink-900">Tampilkan di katalog</span>
      <span className="text-xs text-ink-500">Jika dimatikan, produk tidak terlihat oleh pelanggan. Datanya tetap tersimpan.</span>
    </span>
  );
}

function DangerZone({ onDelete }: { onDelete?: () => void }) {
  return (
    <section
      aria-labelledby="danger-zone"
      className={cn("flex flex-col gap-3 border-y border-error-border bg-error-soft p-3", panelClass, rightColumn)}
    >
      <div className="flex flex-col gap-0.5">
        <h2 id="danger-zone" className="text-sm font-bold text-error">
          Zona berbahaya
        </h2>
        <p className="text-xs text-ink-700">Produk yang dihapus tidak bisa dikembalikan. Kalau hanya ingin menyembunyikan, matikan &quot;Tampilkan di katalog&quot;.</p>
      </div>
      <button
        type="button"
        disabled={!onDelete}
        onClick={onDelete}
        className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-error bg-white text-sm font-bold text-error active:bg-error-soft"
      >
        <Trash2Icon className="size-[18px]" />
        Hapus produk
      </button>
    </section>
  );
}

/** Tanpa `onSave` tombol simpannya mati, dipakai selama data produk masih dimuat. */
function FormBar({ onCancel, onSave, pending = false }: { onCancel: () => void; onSave?: () => void; pending?: boolean }) {
  return (
    <StickyBar className="lg:justify-end lg:gap-3">
      <MButton variant="outline" size="lg" block className="lg:w-[140px]" onClick={onCancel}>
        Batal
      </MButton>
      <MButton size="lg" block className="lg:w-[200px]" loading={pending} disabled={!onSave} onClick={onSave}>
        {pending ? null : <CheckIcon className="size-[18px]" />}
        Simpan produk
      </MButton>
    </StickyBar>
  );
}

function ProductForm({
  product,
  initial = EMPTY_VALUES,
}: {
  product?: EditingProduct;
  initial?: ProductFormValues;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const invalidate = useInvalidateProducts();
  const [values, setValues] = useState<ProductFormValues>(initial);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const scrollToError = useScrollToFormError();
  const [specsText, setSpecsText] = useState(() => specsToText(initial.specs));
  const [deleting, setDeleting] = useState(false);
  const categories = useQuery(trpc.admin.categories.list.queryOptions());

  const create = useMutation(trpc.admin.products.create.mutationOptions());
  const update = useMutation(trpc.admin.products.update.mutationOptions());
  const pending = create.isPending || update.isPending;

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function submit() {
    const parsed = productFormSchema.safeParse({ ...values, specs: textToSpecs(specsText) });
    if (!parsed.success) {
      const next: ProductFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ProductFormValues;
        next[key] ??= issue.message;
      }
      setErrors(next);
      scrollToError();
      return;
    }
    const { stock, ...rest } = parsed.data;
    const fields = { ...rest, sku: rest.sku || null };
    try {
      if (product) {
        await update.mutateAsync({ id: product.id, ...fields });
        toast.success("Perubahan produk disimpan");
      } else {
        await create.mutateAsync({ ...fields, stock });
        toast.success("Produk ditambahkan");
      }
      await invalidate();
      router.push("/admin/produk");
    } catch (error) {
      if (error instanceof TRPCClientError && error.data?.code === "CONFLICT") {
        setErrors({ sku: error.message });
        scrollToError();
      }
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan produk");
    }
  }

  const title = product ? "Ubah produk" : "Tambah produk";
  const hasErrors = Object.values(errors).some(Boolean);

  if (categories.data?.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <AdminHeader title={title} backHref="/admin/produk" />
        <EmptyState
          icon={FolderPlusIcon}
          title="Belum ada kategori"
          description="Buat kategori dulu sebelum menambahkan produk."
          action={
            <MLink href="/admin/kategori/baru" className="h-[46px] px-6">
              Tambah kategori
            </MLink>
          }
        />
      </div>
    );
  }

  return (
    <div className={pageClass}>
      <AdminHeader title={title} backHref="/admin/produk" />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        {hasErrors ? (
          <div className="bg-white px-3 py-2.5 lg:bg-transparent lg:p-0">
            <div role="alert" className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3">
              <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
              <p className="text-[13px] text-ink-900">Periksa isian yang berwarna merah sebelum menyimpan.</p>
            </div>
          </div>
        ) : null}

        <div className={formGrid}>
          <Section title="Foto produk" className={cn(rightColumn, "lg:gap-3")}>
            <ProductImagesField images={values.images} onChange={(images) => set("images", images)} />
            {errors.images ? (
              <p data-form-error className="text-xs font-medium text-error">
                {errors.images}
              </p>
            ) : null}
          </Section>

          <div className={leftColumn}>
            <Section title="Informasi produk">
              <Field id="name" label="Nama produk" error={errors.name}>
                <input
                  id="name"
                  className={cn(box(Boolean(errors.name)), "h-12")}
                  placeholder="Contoh: Gerinda Tangan Makita 9553B"
                  value={values.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </Field>
              <Field id="sku" label="Kode produk (SKU)" error={errors.sku} hint={SKU_HINT}>
                <input
                  id="sku"
                  className={cn(box(Boolean(errors.sku)), "h-12")}
                  placeholder="Contoh: MKT-9553B"
                  value={values.sku}
                  onChange={(e) => set("sku", e.target.value)}
                />
              </Field>
              <div className={pairsClass}>
                <Field id="category" label="Kategori" error={errors.categoryId}>
                  <div className="relative">
                    <select
                      id="category"
                      className={cn(box(Boolean(errors.categoryId)), "h-12 appearance-none pr-10", !values.categoryId && "text-ink-500")}
                      value={categories.data ? values.categoryId : ""}
                      onChange={(e) => set("categoryId", e.target.value)}
                      disabled={!categories.data}
                    >
                      <option value="" disabled>
                        {categories.data ? "Pilih kategori" : "Memuat kategori…"}
                      </option>
                      {categories.data?.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-500" />
                  </div>
                </Field>
                <div className="flex flex-col gap-1.5">
                  <span id="condition-label" className="text-[13px] font-medium text-ink-900 lg:leading-[1.35]">
                    Kondisi
                  </span>
                  <div role="radiogroup" aria-labelledby="condition-label" className={segmentedClass}>
                    {(
                      [
                        ["baru", "Baru"],
                        ["bekas", "Bekas"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={values.condition === value}
                        onClick={() => set("condition", value)}
                        className={cn(
                          "h-[42px] flex-1 rounded-lg text-sm font-bold",
                          values.condition === value
                            ? "bg-white text-brand-700 shadow-[0_1px_4px_rgba(10,40,70,.15)]"
                            : "text-ink-500",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <Field id="price" label="Harga (Rp)" error={errors.price}>
                  <input
                    id="price"
                    inputMode="numeric"
                    className={cn(box(Boolean(errors.price)), "h-12")}
                    placeholder="0"
                    value={values.price}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
                      set("price", digits ? thousands.format(Number(digits)) : "");
                    }}
                  />
                </Field>
                <Field
                  id="stock"
                  label="Stok fisik"
                  error={errors.stock}
                  hint={product ? STOCK_HINT : "Barang bekas biasanya 1 unit"}
                >
                  <input
                    id="stock"
                    inputMode="numeric"
                    disabled={Boolean(product)}
                    className={cn(box(Boolean(errors.stock)), "h-12 disabled:bg-ink-50 disabled:text-ink-500")}
                    value={values.stock}
                    onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))}
                  />
                </Field>
              </div>
            </Section>

            <Section title="Detail">
              <Field id="specs" label="Spesifikasi" error={errors.specs} phoneHint={SPECS_HINT}>
                <textarea
                  id="specs"
                  rows={3}
                  className={cn(box(Boolean(errors.specs)), specsBoxClass)}
                  placeholder={"Daya: 550 W\nChuck: 13 mm"}
                  value={specsText}
                  onChange={(e) => {
                    setSpecsText(e.target.value);
                    setErrors((er) => ({ ...er, specs: undefined }));
                  }}
                />
              </Field>
              <Field
                id="description"
                label="Deskripsi"
                error={errors.description}
                phoneHint={`${thousands.format(values.description.length)} dari ${thousands.format(MAX_DESCRIPTION)} karakter`}
              >
                <textarea
                  id="description"
                  rows={3}
                  className={cn(box(Boolean(errors.description)), descriptionBoxClass)}
                  placeholder="Alat bor untuk bengkel dan proyek harian."
                  value={values.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </Field>
            </Section>
          </div>

          <section className={visibilityClass}>
            <button
              type="button"
              role="switch"
              aria-checked={values.isActive}
              onClick={() => set("isActive", !values.isActive)}
              className={visibilityRowClass}
            >
              <VisibilityText />
              <ToggleTrack on={values.isActive} />
            </button>
          </section>

          {product ? (
            <DangerZone onDelete={() => setDeleting(true)} />
          ) : null}
        </div>

        <FormBar onCancel={() => router.push("/admin/produk")} onSave={submit} pending={pending} />
      </div>

      {product ? (
        <DeleteProductDialog
          product={deleting ? product : null}
          onOpenChange={setDeleting}
          onDeleted={() => router.push("/admin/produk")}
        />
      ) : null}
    </div>
  );
}

function InputSkeleton({ bar, className }: { bar: string; className?: string }) {
  return (
    <div className={cn(box(), "flex h-12 items-center justify-between", className)}>
      <SkeletonText className="flex-1" bar={bar} />
    </div>
  );
}

function TextareaSkeleton({ className }: { className: string }) {
  return (
    <div className={cn(box(), "overflow-hidden", className)}>
      <SkeletonText lines={3} />
    </div>
  );
}

export function ProductFormSkeleton() {
  const router = useRouter();
  return (
    <div role="status" className={pageClass}>
      <span className="sr-only">Memuat produk</span>
      <AdminHeader title="Ubah produk" backHref="/admin/produk" />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div className={formGrid}>
          <Section title="Foto produk" className={cn(rightColumn, "lg:gap-3")}>
            <ProductImagesSkeleton />
          </Section>
          <div className={leftColumn}>
            <Section title="Informasi produk">
              <Field label="Nama produk">
                <InputSkeleton bar="w-56" />
              </Field>
              <Field label="Kode produk (SKU)" hint={SKU_HINT}>
                <InputSkeleton bar="w-28" />
              </Field>
              <div className={pairsClass}>
                <Field label="Kategori">
                  <InputSkeleton bar="w-24" />
                </Field>
                <Field label="Kondisi">
                  <div className={segmentedClass}>
                    <Skeleton className="h-[42px] flex-1 rounded-lg" />
                    <span className="flex-1" />
                  </div>
                </Field>
                <Field label="Harga (Rp)">
                  <InputSkeleton bar="w-24" />
                </Field>
                <Field label="Stok fisik" hint={STOCK_HINT}>
                  <InputSkeleton bar="w-6" className="bg-ink-50" />
                </Field>
              </div>
            </Section>
            <Section title="Detail">
              <Field label="Spesifikasi" phoneHint={SPECS_HINT}>
                <TextareaSkeleton className={specsBoxClass} />
              </Field>
              <Field label="Deskripsi" phoneHint={<SkeletonText bar="w-36" />}>
                <TextareaSkeleton className={descriptionBoxClass} />
              </Field>
            </Section>
          </div>
          <section className={visibilityClass}>
            <div className={visibilityRowClass}>
              <VisibilityText />
              <Skeleton className="h-[26px] w-11 shrink-0 rounded-full" />
            </div>
          </section>
          <DangerZone />
        </div>
        <FormBar onCancel={() => router.push("/admin/produk")} />
      </div>
    </div>
  );
}
