// import { integer, snakeCase, text, varchar } from "drizzle-orm/pg-core";
// import { timestamps, id } from "./utils";

// export const usersTable = snakeCase.table("users", {
//   id,
//   name: varchar({ length: 255 }).notNull(),
//   age: integer().notNull(),
//   fullName: text(),
//   email: varchar({ length: 255 }).notNull().unique(),
//   ...timestamps,
// });

import {
  type AnyPgColumn,
  check,
  foreignKey,
  index,
  pgEnum,
  primaryKey,
  snakeCase,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { gte, sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { generateUniqueString, id, timestamps } from "./utils";

export const rolesEnum = pgEnum("roles", ["guest", "user", "admin"]);
export const statusEnum = pgEnum("status", ["pending", "active", "archived"]);

export const users = snakeCase.table(
  "users",
  {
    id,
    firstName: t.varchar({ length: 256 }),
    lastName: t.varchar({ length: 256 }),
    email: t.varchar().notNull(),
    invitee: t.integer().references((): AnyPgColumn => users.id),
    role: rolesEnum().default("guest"),
    ...timestamps,
  },
  (table) => [t.uniqueIndex("email_idx").on(table.email)],
);

export const posts = snakeCase.table(
  "posts",
  {
    id,
    slug: t.varchar().$default(() => generateUniqueString(16)),
    title: t.varchar({ length: 256 }),
    ownerId: t.integer().references(() => users.id),
    ...timestamps,
  },
  (table) => [
    t.uniqueIndex("slug_idx").on(table.slug),
    t.index("title_idx").on(table.title),
  ],
);

export const comments = snakeCase.table("comments", {
  id,
  text: t.varchar({ length: 256 }),
  postId: t.integer().references(() => posts.id),
  ownerId: t.integer().references(() => users.id),
  ...timestamps,
});

export const categories = snakeCase.table("categories", {
  id,
  name: t.varchar({ length: 100 }).notNull(),
  slug: t.varchar({ length: 120 }).notNull().unique(),
  status: statusEnum().default("active").notNull(),
  ...timestamps,
});

export const products = snakeCase.table(
  "products",
  {
    id,
    sku: t.varchar({ length: 50 }).notNull(),
    title: t.varchar({ length: 255 }).notNull(),
    price: t.integer().notNull(),
    stockQuantity: t.integer().default(0).notNull(),
    categoryId: t.integer().notNull(),
    ...timestamps,
  },
  (table) => [
    unique("sku_unique_idx").on(table.sku),
    check("price_positive_chk", gte(table.price, 0)),
    check("stock_non_negative_chk", sql`${table.stockQuantity} >= 0`),
    foreignKey({
      columns: [table.categoryId],
      foreignColumns: [categories.id],
      name: "fk_products_category",
    })
      .onDelete("cascade")
      .onUpdate("cascade"),
    index("products_title_idx").on(table.title),
    uniqueIndex("category_sku_idx").on(table.categoryId, table.sku),
  ],
);

export const productTags = snakeCase.table(
  "product_tags",
  {
    productId: t
      .integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    tag: t.varchar({ length: 50 }).notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.productId, table.tag],
      name: "product_tags_pk",
    }),
    index("tag_idx").on(table.tag),
  ],
);

export const itemsEmbeddings = snakeCase.table(
  "items_embeddings",
  {
    id,
    content: t.text().notNull(),
    embedding: t.vector({ dimensions: 3 }),
    ...timestamps,
  },
  (table) => [
    index("embedding_hnsw_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);

export const documents = snakeCase.table(
  "documents",
  {
    id,
    title: t.varchar({ length: 255 }).notNull(),
    body: t.text().notNull(),
    // Generated tsvector column for full-text search index
    searchVector: t.customType<{ data: string }>({
      dataType() {
        return "tsvector";
      },
    })("search_vector").generatedAlwaysAs(
      sql`to_tsvector('english', title || ' ' || body)`,
    ),
    ...timestamps,
  },
  (table) => [
    index("search_vector_idx").using("gin", table.searchVector),
  ],
);

