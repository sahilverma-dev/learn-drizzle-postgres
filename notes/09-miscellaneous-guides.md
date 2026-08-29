# 09. Miscellaneous Guides & Utilities

This guide covers advanced utility patterns in Drizzle ORM including column filtering, boolean toggling, row counting, and upsert operations.

---

## Direct Documentation Links

- [Include or Exclude Columns in Query](https://orm.drizzle.team/docs/guides/include-or-exclude-columns)
- [SQL Toggle Value](https://orm.drizzle.team/docs/guides/toggling-a-boolean-field)
- [Count Rows](https://orm.drizzle.team/docs/guides/count-rows)
- [Upsert Query](https://orm.drizzle.team/docs/guides/upsert)

---

## 1. Include or Exclude Columns in Query

Use the `getColumns(target)` helper (`target` can be a table, view, or subquery) to destructure and omit sensitive or unnecessary columns (e.g. passwords, timestamps, internal flags) from standard `SELECT` projections.

> **Note**: In Drizzle ORM v1.0.0+, `getTableColumns` is deprecated in favor of the unified `getColumns` helper.

```ts
import { getColumns } from "drizzle-orm";
import { users } from "./db/schema";

// Exclude deletedAt and updatedAt from select
const { deletedAt, updatedAt, ...usersPublicFields } = getColumns(users);

const publicUsers = await db
  .select(usersPublicFields)
  .from(users);
```

---

## 2. SQL Toggle Value

Toggle boolean flags or state expressions atomically inside PostgreSQL using `not(table.field)` or SQL CASE expressions:

```ts
import { not, sql } from "drizzle-orm";

// Toggle boolean column
await db
  .update(userSettings)
  .set({ notificationsEnabled: not(userSettings.notificationsEnabled) })
  .where(eq(userSettings.userId, 1));
```

---

## 3. Count Rows

Use `count()` and `countDistinct()` helpers from `drizzle-orm` for clean row counting without raw string casts:

```ts
import { count, countDistinct } from "drizzle-orm";

// Total row count
const [{ totalProducts }] = await db
  .select({ totalProducts: count() })
  .from(products);

// Count distinct categories
const [{ distinctCategories }] = await db
  .select({ distinctCategories: countDistinct(products.categoryId) })
  .from(products);
```

---

## 4. Upsert Query (`ON CONFLICT`)

Upsert inserts a record or updates existing matching rows on constraint conflict (e.g., unique SKU or primary key).

### `onConflictDoUpdate`
```ts
const [upsertedProduct] = await db
  .insert(products)
  .values({
    sku: "SKU-DEMO",
    title: "Product Title",
    price: 1800,
    stockQuantity: 20,
    categoryId: 1,
  })
  .onConflictDoUpdate({
    target: products.sku,
    set: {
      title: "Updated Title",
      price: 1800,
      stockQuantity: sql`${products.stockQuantity} + 10`,
    },
  })
  .returning();
```

### `onConflictDoNothing`
```ts
await db
  .insert(products)
  .values(productData)
  .onConflictDoNothing({ target: products.sku });
```

---

## Key Takeaways

1. **`getTableColumns` Helper**: Streamlines selecting subset column objects without repeating column lists.
2. **`count()` Helper**: Native aggregation helper for counting total or distinct database rows.
3. **Atomic Upserts**: `onConflictDoUpdate` combines insert and update into a single atomic operation without race conditions.
