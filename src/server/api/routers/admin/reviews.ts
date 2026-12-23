import { TRPCError } from "@trpc/server";
import { and, asc, count, desc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { replyInput } from "@/features/reviews/schemas";
import { likePattern, pageCount } from "@/server/db/helpers";
import { products, reviews, reviewStatusEnum, users } from "@/server/db/schema";
import { photosByReview, visibleRatingSummary } from "@/server/services/reviews";
import { adminProcedure, createTRPCRouter } from "../../trpc";

const REVIEW_FILTERS = ["semua", "tampil", "tersembunyi", "belum_dibalas"] as const;
type ReviewFilter = (typeof REVIEW_FILTERS)[number];

const FILTER_WHERE: Record<ReviewFilter, SQL | undefined> = {
  semua: undefined,
  tampil: eq(reviews.status, "tampil"),
  tersembunyi: eq(reviews.status, "tersembunyi"),
  belum_dibalas: and(eq(reviews.status, "tampil"), isNull(reviews.ownerReply)),
};

function countOf(filter: ReviewFilter) {
  const where = FILTER_WHERE[filter];
  return where ? sql<number>`count(*) filter (where ${where})`.mapWith(Number) : count();
}

const FILTER_COUNTS = {
  semua: countOf("semua"),
  tampil: countOf("tampil"),
  tersembunyi: countOf("tersembunyi"),
  belum_dibalas: countOf("belum_dibalas"),
};

const idInput = z.object({ id: z.uuid() });

function notFound(): never {
  throw new TRPCError({ code: "NOT_FOUND", message: "Ulasan tidak ditemukan" });
}

export const adminReviewsRouter = createTRPCRouter({
  list: adminProcedure
    .input(
      z.object({
        filter: z.enum(REVIEW_FILTERS).default("semua"),
        productId: z.uuid().optional(),
        rating: z.number().int().min(1).max(5).optional(),
        q: z.string().trim().max(100).optional(),
        sort: z.enum(["terbaru", "terlama"]).default("terbaru"),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(1).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const scope = and(
        input.productId ? eq(reviews.productId, input.productId) : undefined,
        input.rating ? eq(reviews.rating, input.rating) : undefined,
        input.q
          ? or(
              ilike(reviews.comment, likePattern(input.q)),
              ilike(users.name, likePattern(input.q)),
              ilike(products.name, likePattern(input.q))
            )
          : undefined
      );
      const where = and(scope, FILTER_WHERE[input.filter]);
      const created = input.sort === "terbaru" ? desc(reviews.createdAt) : asc(reviews.createdAt);

      const [items, [counts], summary, productOptions] = await Promise.all([
        ctx.db
          .select({
            id: reviews.id,
            productId: reviews.productId,
            productName: products.name,
            authorName: users.name,
            rating: reviews.rating,
            comment: reviews.comment,
            status: reviews.status,
            ownerReply: reviews.ownerReply,
            repliedAt: reviews.repliedAt,
            moderatedAt: reviews.moderatedAt,
            createdAt: reviews.createdAt,
          })
          .from(reviews)
          .innerJoin(users, eq(users.id, reviews.userId))
          .innerJoin(products, eq(products.id, reviews.productId))
          .where(where)
          .orderBy(created, asc(reviews.id))
          .limit(input.pageSize)
          .offset((input.page - 1) * input.pageSize),
        ctx.db
          .select(FILTER_COUNTS)
          .from(reviews)
          .innerJoin(users, eq(users.id, reviews.userId))
          .innerJoin(products, eq(products.id, reviews.productId))
          .where(scope),
        visibleRatingSummary(ctx.db, input.productId),
        ctx.db
          .selectDistinct({ id: products.id, name: products.name })
          .from(reviews)
          .innerJoin(products, eq(products.id, reviews.productId))
          .orderBy(asc(products.name)),
      ]);

      const photos = await photosByReview(
        ctx.db,
        items.map((row) => row.id)
      );

      return {
        items: items.map((row) => ({ ...row, photos: photos.get(row.id) ?? [] })),
        counts,
        ...summary,
        productOptions,
        page: input.page,
        pageCount: pageCount(counts[input.filter], input.pageSize),
      };
    }),

  /** Ringkasan seluruh toko, tidak ikut berubah saat daftar difilter. */
  stats: adminProcedure.query(async ({ ctx }) => {
    const [[counts], { ratingAvg }] = await Promise.all([
      ctx.db.select(FILTER_COUNTS).from(reviews),
      visibleRatingSummary(ctx.db),
    ]);
    return { ...counts, ratingAvg };
  }),

  unrepliedCount: adminProcedure.query(async ({ ctx }) => {
    const [row] = await ctx.db
      .select({ total: count() })
      .from(reviews)
      .where(FILTER_WHERE.belum_dibalas);
    return row?.total ?? 0;
  }),

  reply: adminProcedure.input(replyInput).mutation(async ({ ctx, input }) => {
    const [row] = await ctx.db
      .update(reviews)
      .set({ ownerReply: input.reply, repliedAt: new Date() })
      .where(eq(reviews.id, input.id))
      .returning({ id: reviews.id });
    if (!row) notFound();
  }),

  setStatus: adminProcedure
    .input(idInput.extend({ status: z.enum(reviewStatusEnum.enumValues) }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .update(reviews)
        .set({ status: input.status, moderatedBy: ctx.user.id, moderatedAt: new Date() })
        .where(eq(reviews.id, input.id))
        .returning({ id: reviews.id });
      if (!row) notFound();
    }),
});
