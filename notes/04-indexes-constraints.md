# 04. Indexes & Constraints

This guide covers all schema constraints and index declarations in Drizzle ORM.

---

## Direct Documentation Links

- [Constraints](https://orm.drizzle.team/docs/indexes-constraints#constraints)
- [Default](https://orm.drizzle.team/docs/indexes-constraints#default)
- [Not null](https://orm.drizzle.team/docs/indexes-constraints#not-null)
- [Unique](https://orm.drizzle.team/docs/indexes-constraints#unique)
- [Check](https://orm.drizzle.team/docs/indexes-constraints#check)
- [Primary Key](https://orm.drizzle.team/docs/indexes-constraints#primary-key)
- [Composite Primary Key](https://orm.drizzle.team/docs/indexes-constraints#composite-primary-key)
- [Foreign Key](https://orm.drizzle.team/docs/indexes-constraints#foreign-key)
- [Indexes](https://orm.drizzle.team/docs/indexes-constraints#indexes)

---

## 1. Column-level Constraints

Column-level constraints are chained directly onto column definitions.

### Default (`.default()`) & Dynamic Default (`.defaultNow()`)

```ts
status: statusEnum().default("active"),
createdAt: t.timestamp().defaultNow(),
```

### Not Null (`.notNull()`)

```ts
name: t.varchar({ length: 100 }).notNull(),
```

### Unique (`.unique()`)

```ts
slug: t.varchar({ length: 120 }).notNull().unique(),
```

### Primary Key (`.primaryKey()`)

```ts
id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
```

---

## 2. Table-level Constraints & Indexes

Table-level constraints are defined inside the second callback argument of `pgTable` / `snakeCase.table`.

```ts
import {
  check,
  foreignKey,
  index,
  primaryKey,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { gte, sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";

export const products = snakeCase.table(
  "products",
  {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    sku: t.varchar({ length: 50 }).notNull(),
    title: t.varchar({ length: 255 }).notNull(),
    price: t.integer().notNull(),
    stockQuantity: t.integer().default(0).notNull(),
    categoryId: t.integer().notNull(),
  },
  (table) => [
    // Unique constraint
    unique("sku_unique_idx").on(table.sku),

    // Check constraints
    check("price_positive_chk", gte(table.price, 0)),
    check("stock_non_negative_chk", sql`${table.stockQuantity} >= 0`),

    // Explicit Foreign Key
    foreignKey({
      columns: [table.categoryId],
      foreignColumns: [categories.id],
      name: "fk_products_category",
    })
      .onDelete("cascade")
      .onUpdate("cascade"),

    // Indexes & Unique Indexes
    index("title_idx").on(table.title),
    uniqueIndex("category_sku_idx").on(table.categoryId, table.sku),
  ],
);
```

---

## 3. Composite Primary Key

A composite primary key combines multiple columns to form a unique identifier for each row.

```ts
import { primaryKey } from "drizzle-orm/pg-core";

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
  ],
);
```

---

## Key Takeaways

1. **Column vs Table Level**: Single-column constraints (`notNull()`, `unique()`, `default()`) can be chained directly on column definitions, while multi-column constraints or custom named constraints (`check()`, `primaryKey()`, `foreignKey()`, `index()`) are placed in the table extra-config array.
2. **Composite Primary Keys**: Use `primaryKey({ columns: [...] })` in table extra-config for junction tables or composite entities.
3. **Check Constraints**: Combine Drizzle operators (`gte`, `lte`) or raw `sql` literals inside `check()` to enforce database-level business rules.
