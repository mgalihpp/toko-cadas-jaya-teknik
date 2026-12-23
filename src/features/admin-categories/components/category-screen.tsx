"use client";

import { useQuery } from "@tanstack/react-query";
import { FolderIcon, PlusIcon, TriangleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminContentClass, adminTopActionClass, panelClass } from "@/components/desktop/admin-ui";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { EmptyState, ErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { CategoryForm } from "./category-form";
import { CategoryTable } from "./category-list";

type View = { mode: "list" } | { mode: "create" } | { mode: "edit"; id: string };

export function CategoryList() {
  return <CategoryScreen view={{ mode: "list" }} />;
}

export function CategoryCreateForm() {
  return <CategoryScreen view={{ mode: "create" }} />;
}

export function CategoryEditForm({ id }: { id: string }) {
  return <CategoryScreen view={{ mode: "edit", id }} />;
}

/**
 * Di HP daftar dan form adalah halaman terpisah. Di desktop keduanya satu layar,
 * jadi ketiga alamat merender layar ini dan hanya beda mode formnya.
 */
function CategoryScreen({ view }: { view: View }) {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [visit, setVisit] = useState(0);
  const isList = view.mode === "list";

  // Next menyimpan state halaman yang ditinggalkan, jadi pesan dan isian lama dibersihkan saat pergi.
  useEffect(
    () => () => {
      setDeleteError(null);
      setVisit((n) => n + 1);
    },
    [],
  );

  function startCreate() {
    if (view.mode === "edit") router.push("/admin/kategori/baru");
    else nameRef.current?.focus();
  }

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        title={isList ? "Kategori" : view.mode === "edit" ? "Ubah kategori" : "Tambah kategori"}
        desktopTitle="Kategori"
        backHref={isList ? undefined : "/admin/kategori"}
        right={
          isList ? (
            <AdminHeaderAction label="Tambah kategori" href="/admin/kategori/baru">
              <PlusIcon className="size-6" strokeWidth={1.8} />
            </AdminHeaderAction>
          ) : null
        }
        desktopActions={
          <MButton className={adminTopActionClass} onClick={startCreate}>
            <PlusIcon className="size-[18px]" />
            Tambah kategori
          </MButton>
        }
      />
      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        {deleteError ? (
          <div
            role="alert"
            className="hidden items-start gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3 lg:flex"
          >
            <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
            <div className="flex flex-col gap-0.5 leading-[1.35]">
              <p className="text-sm font-bold text-error">Gagal menghapus</p>
              <p className="text-[13px] text-ink-900">{deleteError}</p>
            </div>
          </div>
        ) : null}
        <div className="flex flex-1 flex-col lg:flex-none lg:flex-row lg:items-start lg:gap-5">
          <div className={cn("flex-1 flex-col lg:block lg:min-w-0", isList ? "flex" : "hidden")}>
            <CategoryTable
              onDeleteError={setDeleteError}
              onDeleted={(id) => {
                if (view.mode === "edit" && view.id === id) router.replace("/admin/kategori");
              }}
            />
          </div>
          <div className={cn("flex-1 flex-col lg:block lg:w-[330px] xl:w-[402px] lg:flex-none", isList ? "hidden" : "flex")}>
            {view.mode === "edit" ? (
              <EditPanel key={visit} id={view.id} nameRef={nameRef} />
            ) : (
              <CategoryForm nameRef={nameRef} autoFocus={view.mode === "create"} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EditPanel({ id, nameRef }: { id: string; nameRef: React.Ref<HTMLInputElement> }) {
  const trpc = useTRPC();
  const categories = useQuery(trpc.admin.categories.list.queryOptions());

  // Di desktop pesan gagal dan tombol coba lagi sudah tampil di tabel sebelahnya.
  if (categories.isError) {
    return (
      <ErrorState
        className="lg:hidden"
        description={categories.error.message}
        onRetry={() => categories.refetch()}
      />
    );
  }
  if (!categories.data) {
    return <Skeleton className="h-64 w-full rounded-none lg:h-[420px] lg:rounded-[12px]" />;
  }
  const category = categories.data.find((c) => c.id === id);
  if (!category) {
    return (
      <div className={panelClass}>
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
      </div>
    );
  }
  return <CategoryForm category={category} nameRef={nameRef} autoFocus />;
}
