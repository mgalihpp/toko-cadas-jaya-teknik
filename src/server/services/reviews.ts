import { TRPCError } from "@trpc/server";
import { and, asc, avg, count, eq, inArray } from "drizzle-orm";
import type { ReviewPhotoInput } from "@/features/reviews/schemas";
import type { Db } from "@/server/db";
import { orderItems, orders, reviewPhotos, reviews } from "@/server/db/schema";

export type ReviewSummary = { rating: number; createdAt: Date };

export async function visibleRatingSummary(db: Db, productId?: string) {
  const [row] = await db
    .select({ ratingAvg: avg(reviews.rating), reviewCount: count() })
    .from(reviews)
    .where(
      and(eq(reviews.status, "tampil"), productId ? eq(reviews.productId, productId) : undefined)
    );
  return {
    ratingAvg: row?.ratingAvg == null ? null : Number(row.ratingAvg),
    reviewCount: row?.reviewCount ?? 0,
  };
}

export async function reviewsByOrderItem(db: Db, orderItemIds: string[]) {
  const map = new Map<string, ReviewSummary>();
  if (orderItemIds.length === 0) return map;
  const rows = await db
    .select({
      orderItemId: reviews.orderItemId,
      rating: reviews.rating,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(inArray(reviews.orderItemId, orderItemIds));
  for (const row of rows) map.set(row.orderItemId, { rating: row.rating, createdAt: row.createdAt });
  return map;
}

export async function createReview(
  db: Db,
  userId: string,
  input: { orderItemId: string; rating: number; comment: string | null; photos: ReviewPhotoInput[] }
) {
  const [item] = await db
    .select({
      productId: orderItems.productId,
      productName: orderItems.productName,
      code: orders.code,
      ownerId: orders.userId,
      status: orders.status,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(eq(orderItems.id, input.orderItemId));

  if (!item || item.ownerId !== userId) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Ulasan hanya bisa ditulis untuk pesanan milikmu.",
    });
  }
  if (item.status !== "selesai") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: `Pesanan ${item.code} belum berstatus Selesai. Ulasan bisa ditulis setelah pesanan selesai.`,
    });
  }

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(reviews)
      .values({
        orderItemId: input.orderItemId,
        productId: item.productId,
        userId,
        rating: input.rating,
        comment: input.comment,
      })
      .onConflictDoNothing({ target: reviews.orderItemId })
      .returning({ id: reviews.id });

    if (!created) {
      throw new TRPCError({
        code: "CONFLICT",
        message: `${item.productName} pada pesanan ${item.code} sudah kamu ulas. Satu produk dalam pesanan hanya bisa diulas satu kali.`,
      });
    }
    if (input.photos.length > 0) {
      await tx.insert(reviewPhotos).values(
        input.photos.map((photo, position) => ({
          reviewId: created.id,
          url: photo.url,
          fileKey: photo.fileKey,
          position,
        }))
      );
    }
    return created;
  });
}

export type ReviewPhotoView = { id: string; url: string };

export async function photosByReview(db: Db, reviewIds: string[]) {
  const map = new Map<string, ReviewPhotoView[]>();
  if (reviewIds.length === 0) return map;
  const rows = await db
    .select({ id: reviewPhotos.id, reviewId: reviewPhotos.reviewId, url: reviewPhotos.url })
    .from(reviewPhotos)
    .where(inArray(reviewPhotos.reviewId, reviewIds))
    .orderBy(asc(reviewPhotos.position));
  for (const { reviewId, ...photo } of rows) {
    map.set(reviewId, [...(map.get(reviewId) ?? []), photo]);
  }
  return map;
}
