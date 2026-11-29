import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { reviewInput } from "@/features/reviews/schemas";
import { maskName } from "@/lib/mask-name";
import { reviews, users } from "@/server/db/schema";
import { createReview, photosByReview } from "@/server/services/reviews";
import { createTRPCRouter, customerProcedure, publicProcedure } from "../trpc";

export const reviewsRouter = createTRPCRouter({
  create: customerProcedure
    .input(reviewInput)
    .mutation(({ ctx, input }) => createReview(ctx.db, ctx.user.id, input)),

  listByProduct: publicProcedure
    .input(
      z.object({
        productId: z.uuid(),
        limit: z.number().int().min(1).max(20).default(10),
        cursor: z.number().int().min(0).nullish(),
      })
    )
    .query(async ({ ctx, input }) => {
      const offset = input.cursor ?? 0;
      const rows = await ctx.db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          ownerReply: reviews.ownerReply,
          repliedAt: reviews.repliedAt,
          createdAt: reviews.createdAt,
          name: users.name,
        })
        .from(reviews)
        .innerJoin(users, eq(users.id, reviews.userId))
        .where(and(eq(reviews.productId, input.productId), eq(reviews.status, "tampil")))
        .orderBy(desc(reviews.createdAt), desc(reviews.id))
        .limit(input.limit + 1)
        .offset(offset);
      const page = rows.slice(0, input.limit);
      const photos = await photosByReview(
        ctx.db,
        page.map((row) => row.id)
      );
      return {
        items: page.map(({ name, ...row }) => ({
          ...row,
          authorName: maskName(name),
          photos: photos.get(row.id) ?? [],
        })),
        nextCursor: rows.length > input.limit ? offset + input.limit : null,
      };
    }),
});
