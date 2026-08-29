import {
  check,
  foreignKey,
  index,
  primaryKey,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { gte, sql } from "drizzle-orm";
import { pgEnum, snakeCase } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

// ==========================================
// 1. Column Constraints: Default, Not Null, Unique, Primary Key
// https://orm.drizzle.team/docs/indexes-constraints
// ==========================================

export const statusEnum = pgEnum("status", ["pending", "active", "archived"]);

export const categories = snakeCase.table("categories", {
  // Primary Key (column-level)
  id: t.integer().primaryKey().generatedAlwaysAsIdentity(),

  // Default constraint (static default & dynamic default)
  name: t.varchar({ length: 100 }).notNull(),
  slug: t.varchar({ length: 120 }).notNull().unique(), // Unique constraint (column-level)
  status: statusEnum().default("active").notNull(), // Default constraint
  createdAt: t.timestamp().defaultNow().notNull(), // Dynamic Default constraint
});

// ==========================================
// 2. Table-level Constraints: Composite Primary Key, Check, Foreign Key, Unique, Indexes
// ==========================================

export const products = snakeCase.table(
  "products",
  {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    sku: t.varchar({ length: 50 }).notNull(),
    title: t.varchar({ length: 255 }).notNull(),
    price: t.integer().notNull(), // Price in cents
    stockQuantity: t.integer().default(0).notNull(),
    categoryId: t.integer().notNull(),
  },
  (table) => [
    // Unique constraint (table-level multi-column or single column)
    unique("sku_unique_idx").on(table.sku),

    // Check constraint
    check("price_positive_chk", gte(table.price, 0)),
    check("stock_non_negative_chk", sql`${table.stockQuantity} >= 0`),

    // Foreign key constraint (explicit table-level foreign key)
    foreignKey({
      columns: [table.categoryId],
      foreignColumns: [categories.id],
      name: "fk_products_category",
    })
      .onDelete("cascade")
      .onUpdate("cascade"),

    // Single-column & Multi-column Indexes / Unique Indexes
    index("title_idx").on(table.title),
    uniqueIndex("category_sku_idx").on(table.categoryId, table.sku),
  ],
);

// ==========================================
// 3. Composite Primary Key Table Example
// https://orm.drizzle.team/docs/indexes-constraints#composite-primary-key
// ==========================================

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
    // Composite Primary Key (table-level)
    primaryKey({
      columns: [table.productId, table.tag],
      name: "product_tags_pk",
    }),

    // Index on tag field
    index("tag_idx").on(table.tag),
  ],
);

console.log("✅ Indexes & Constraints schema file defined successfully!");
