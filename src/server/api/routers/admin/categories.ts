import { TRPCError } from "@trpc/server";
import { asc, count, eq } from "drizzle-orm";
import { z } from "zod";
import { categories, products } from "@/server/db/schema";
import { CATEGORY_ICON_KEYS } from "@/lib/category-icon-keys";
import { randomSuffix, slugify } from "@/lib/slug";
import { adminProcedure, createTRPCRouter } from "../../trpc";
import type { Db } from "@/server/db";

const nameInput = z.string().trim().min(2).max(80);
const iconInput = z.enum(CATEGORY_ICON_KEYS).nullable().default(null);

const slugInput = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .optional();

/** Slug yang diketik admin tidak boleh diam-diam diganti, jadi bentrok ditolak. */
async function requestedSlug(db: Db, slug: string, ignoreId?: string) {
  const [hit] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
  if (hit && hit.id !== ignoreId) {
    throw new TRPCError({ code: "CONFLICT", message: "Slug ini sudah dipakai kategori lain" });
  }
  return slug;
}

async function uniqueSlug(db: Db, name: string, ignoreId?: string) {
  const base = slugify(name) || "kategori";
  const [hit] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, base));
  return hit && hit.id !== ignoreId ? `${base}-${randomSuffix()}` : base;
}

export const adminCategoriesRouter = createTRPCRouter({
  list: adminProcedure.query(({ ctx }) =>
    ctx.db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        icon: categories.icon,
        updatedAt: categories.updatedAt,
        productCount: count(products.id),
      })
      .from(categories)
      .leftJoin(products, eq(products.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(asc(categories.name))
  ),

  create: adminProcedure
    .input(z.object({ name: nameInput, icon: iconInput, slug: slugInput }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .insert(categories)
        .values({
          name: input.name,
          icon: input.icon,
          slug: input.slug ? await requestedSlug(ctx.db, input.slug) : await uniqueSlug(ctx.db, input.name),
        })
        .returning();
      return row;
    }),

  update: adminProcedure
    .input(z.object({ id: z.uuid(), name: nameInput, icon: iconInput, slug: slugInput }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .update(categories)
        .set({
          name: input.name,
          icon: input.icon,
          slug: input.slug
            ? await requestedSlug(ctx.db, input.slug, input.id)
            : await uniqueSlug(ctx.db, input.name, input.id),
        })
        .where(eq(categories.id, input.id))
        .returning();
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kategori tidak ditemukan" });
      }
      return row;
    }),

  delete: adminProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [{ used }] = await ctx.db
        .select({ used: count() })
        .from(products)
        .where(eq(products.categoryId, input.id));
      if (used > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: `Kategori ini masih dipakai ${used} produk, jadi tidak bisa dihapus`,
        });
      }
      await ctx.db.delete(categories).where(eq(categories.id, input.id));
    }),
});
