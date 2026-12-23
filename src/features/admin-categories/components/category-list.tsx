"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderIcon, InfoIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon, TriangleAlertIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AdminCell,
  adminContentClass,
  AdminListSearch,
  AdminRow,
  AdminTable,
} from "@/components/desktop/admin-ui";
import { AdminHeader, AdminHeaderAction } from "@/components/layout";
import { MButton, MLink } from "@/components/mobile/m-button";
import { BottomSheet, SheetRoot } from "@/components/mobile/sheet";
import { StickyBar } from "@/components/mobile/sticky-bar";
import { EmptyState, ErrorState } from "@/components/shared";
import { CategoryGlyph } from "@/components/shared/category-glyph";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { resolveCategoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

const actionButton = "flex size-10 items-center justify-center rounded-full";

const COLUMNS = "2fr 1fr 110px";
const HEAD = ["Kategori", "Jumlah produk", "Aksi"];
const statePanel = "lg:rounded-[12px] lg:border lg:border-ink-200 lg:bg-white";
const phoneRowClass = "flex items-center gap-2 border-b border-ink-200 bg-white py-2 pr-2 pl-3";

function RowsSkeleton() {
  const actions = ["ubah", "hapus"].map((key) => (
    <span key={key} className={actionButton}>
      <Skeleton className="size-5" />
    </span>
  ));
  const rows = Array.from({ length: 8 }, (_, i) => i);
  return (
    <div role="status">
      <span className="sr-only">Memuat kategori</span>
      <div className="lg:hidden">
        {rows.map((i) => (
          <div key={i} className={phoneRowClass}>
            <Skeleton className="size-[42px] shrink-0 rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-px">
              <SkeletonText className="text-[15px]" bar="w-28" />
              <SkeletonText className="text-xs" bar="w-14" />
            </div>
            {actions}
          </div>
        ))}
      </div>
      <AdminTable label="Memuat kategori" columns={COLUMNS} head={HEAD}>
        {rows.map((i) => (
          <AdminRow key={i}>
            <AdminCell className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <SkeletonText className="flex-1 text-[15px]" bar="w-28" />
            </AdminCell>
            <AdminCell>
              <SkeletonText bar="w-16" />
            </AdminCell>
            <AdminCell className="flex items-center gap-0.5">{actions}</AdminCell>
          </AdminRow>
        ))}
      </AdminTable>
    </div>
  );
}

/** Susunannya mengikuti halaman produk: cari dan tombol tambah ada di atas tabel, atau di bar bawah pada HP. */
export function CategoryList() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const categories = useQuery(trpc.admin.categories.list.queryOptions());
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);

  const remove = useMutation(
    trpc.admin.categories.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Kategori dihapus");
        setToDelete(null);
        await Promise.all([
          queryClient.invalidateQueries(trpc.admin.categories.pathFilter()),
          queryClient.invalidateQueries(trpc.catalog.pathFilter()),
        ]);
      },
      onError: (error) => {
        setToDelete(null);
        if (window.matchMedia("(min-width: 1024px)").matches) setDeleteError(error.message);
        else toast.error(error.message);
        void queryClient.invalidateQueries(trpc.admin.categories.pathFilter());
      },
    }),
  );

  // Next menyimpan state halaman yang ditinggalkan. Tanpa ini kategori yang baru ditambah bisa
  // tidak kelihatan, karena daftarnya masih tersaring kata kunci lama.
  useEffect(
    () => () => {
      setQ("");
      setSearching(false);
      setDeleteError(null);
    },
    [],
  );

  function askDelete(c: { id: string; name: string; productCount: number }) {
    if (c.productCount > 0) {
      setDeleteError(`Kategori ${c.name} masih dipakai ${c.productCount} produk, jadi tidak bisa dihapus.`);
      return;
    }
    setDeleteError(null);
    setToDelete({ id: c.id, name: c.name });
  }

  const all = categories.data ?? [];
  const rows = all.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));

  const hasSearch = searching || Boolean(q);

  return (
    <div className="flex flex-1 flex-col pb-[76px] lg:pb-0">
      <AdminHeader
        title="Kategori"
        right={
          <AdminHeaderAction
            label={hasSearch ? "Tutup pencarian" : "Cari"}
            onClick={() => {
              if (hasSearch) setQ("");
              setSearching(!hasSearch);
            }}
          >
            {hasSearch ? <XIcon className="size-6" strokeWidth={1.8} /> : <SearchIcon className="size-6" strokeWidth={1.8} />}
          </AdminHeaderAction>
        }
      />
      {hasSearch ? (
        <div className="border-b border-ink-200 bg-white px-3 py-2 lg:hidden">
          <div className="flex h-11 items-center gap-2 rounded-[10px] bg-ink-50 px-3">
            <SearchIcon className="size-5 text-brand-600" strokeWidth={2} />
            <input
              autoFocus
              type="search"
              aria-label="Cari kategori"
              placeholder="Cari kategori"
              maxLength={100}
              value={q}
              onChange={(e) => {
                setSearching(true);
                setQ(e.target.value);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-500"
            />
          </div>
        </div>
      ) : null}

      <div className={cn("flex flex-1 flex-col", adminContentClass)}>
        <div className="hidden items-center gap-2.5 lg:flex">
          <AdminListSearch label="Cari nama kategori" value={q} onChange={setQ} />
          <MLink href="/admin/kategori/baru" size="sm" className="px-5 text-[15px]">
            <PlusIcon className="size-[18px]" />
            Tambah kategori
          </MLink>
        </div>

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

        {categories.isError ? (
          <ErrorState
            description={categories.error.message}
            onRetry={() => categories.refetch()}
            className={statePanel}
          />
        ) : !categories.data ? (
          <RowsSkeleton />
        ) : (
          <>
            {rows.length === 0 ? (
              <EmptyState
                className={statePanel}
                icon={FolderIcon}
                title={q ? "Kategori tidak ditemukan" : "Belum ada kategori"}
                description={q ? "Coba kata kunci lain." : "Kategori membantu pelanggan menyaring produk di katalog."}
              />
            ) : null}
            <ul className="lg:hidden">
              {rows.map((c) => {
                const used = c.productCount > 0;
                return (
                  <li key={c.id} className={phoneRowClass}>
                    <span className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-brand-100">
                      <CategoryGlyph name={resolveCategoryIcon(c.icon, c.slug)} className="size-7 text-brand-600" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-px">
                      <p className="truncate text-[15px] font-bold text-ink-900">{c.name}</p>
                      <p className="text-xs text-ink-500">{c.productCount} produk</p>
                    </div>
                    <Link
                      href={`/admin/kategori/${c.id}`}
                      aria-label={`Ubah ${c.name}`}
                      className={cn(actionButton, "text-brand-600")}
                    >
                      <PencilIcon className="size-5" strokeWidth={1.8} />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Hapus ${c.name}`}
                      disabled={used}
                      title={used ? "Kategori masih dipakai produk" : undefined}
                      onClick={() => askDelete(c)}
                      className={cn(actionButton, used ? "text-[#B6C2CD]" : "text-error")}
                    >
                      <Trash2Icon className="size-5" strokeWidth={1.8} />
                    </button>
                  </li>
                );
              })}
            </ul>
            {rows.length === 0 ? null : (
              <AdminTable label="Daftar kategori" columns={COLUMNS} head={HEAD}>
                {rows.map((c) => (
                  <AdminRow key={c.id}>
                    <AdminCell className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100">
                        <CategoryGlyph name={resolveCategoryIcon(c.icon, c.slug)} className="size-7 text-brand-600" />
                      </span>
                      <span className="line-clamp-2 min-w-0 text-[15px] font-bold">{c.name}</span>
                    </AdminCell>
                    <AdminCell className="text-ink-500">{c.productCount} produk</AdminCell>
                    <AdminCell className="flex items-center gap-0.5">
                      <Link
                        href={`/admin/kategori/${c.id}`}
                        aria-label={`Ubah ${c.name}`}
                        className={cn(actionButton, "text-brand-600 hover:bg-brand-100")}
                      >
                        <PencilIcon className="size-[22px]" strokeWidth={1.8} />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Hapus ${c.name}`}
                        title={c.productCount > 0 ? "Kategori masih dipakai produk" : undefined}
                        onClick={() => askDelete(c)}
                        className={cn(
                          actionButton,
                          c.productCount > 0 ? "text-[#B6C2CD] hover:bg-ink-50" : "text-error hover:bg-error-soft",
                        )}
                      >
                        <Trash2Icon className="size-[22px]" strokeWidth={1.8} />
                      </button>
                    </AdminCell>
                  </AdminRow>
                ))}
              </AdminTable>
            )}
          </>
        )}

        <p className="hidden items-center gap-2 text-[13px] leading-[1.35] text-ink-500 lg:flex">
          <InfoIcon className="size-[18px] shrink-0" strokeWidth={2} />
          Kategori yang masih dipakai produk tidak bisa dihapus. Pindahkan produknya dulu.
        </p>
      </div>

      <StickyBar className="bottom-[68px] lg:hidden">
        <MLink href="/admin/kategori/baru" size="lg" block>
          <PlusIcon className="size-[18px]" />
          Tambah kategori
        </MLink>
      </StickyBar>

      <SheetRoot open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <BottomSheet title="Hapus kategori">
          <div className="flex flex-col gap-3 px-4 pt-2 pb-5">
            <div className="flex gap-2.5 rounded-[10px] border border-error-border bg-error-soft p-3">
              <TriangleAlertIcon className="size-5 shrink-0 text-error" strokeWidth={2} />
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-bold text-error">Hapus kategori?</p>
                <p className="text-[13px] text-ink-900">
                  Kategori {toDelete?.name} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <MButton variant="outline" size="lg" className="w-[110px]" onClick={() => setToDelete(null)}>
                Batal
              </MButton>
              <MButton
                variant="danger"
                size="lg"
                block
                loading={remove.isPending}
                onClick={() => toDelete && remove.mutate({ id: toDelete.id })}
              >
                Hapus kategori
              </MButton>
            </div>
          </div>
        </BottomSheet>
      </SheetRoot>
    </div>
  );
}
