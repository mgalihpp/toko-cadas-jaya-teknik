import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { products } from "./catalog";
import { orderItems } from "./orders";
import { reviewStatusEnum, timestamps } from "./shared";

export const reviews = pgTable(
  "reviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderItemId: uuid("order_item_id")
      .notNull()
      .unique()
      .references(() => orderItems.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer().notNull(),
    comment: text(),
    status: reviewStatusEnum().notNull().default("tampil"),
    ownerReply: text("owner_reply"),
    repliedAt: timestamp("replied_at", { withTimezone: true }),
    moderatedBy: text("moderated_by"),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("reviews_product_idx").on(t.productId, t.status, t.createdAt),
    index("reviews_user_idx").on(t.userId),
    check("reviews_rating_range", sql`${t.rating} BETWEEN 1 AND 5`),
    check(
      "reviews_comment_length",
      sql`${t.comment} IS NULL OR char_length(${t.comment}) <= 500`
    ),
    check(
      "reviews_reply_length",
      sql`${t.ownerReply} IS NULL OR char_length(${t.ownerReply}) <= 500`
    ),
  ]
);

export const reviewsRelations = relations(reviews, ({ one }) => ({
  orderItem: one(orderItems, {
    fields: [reviews.orderItemId],
    references: [orderItems.id],
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));
