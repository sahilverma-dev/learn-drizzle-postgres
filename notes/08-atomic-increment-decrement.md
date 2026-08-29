# 08. SQL Atomic Increment & Decrement Values

This guide covers performing safe atomic increment and decrement operations on numeric database columns using Drizzle ORM's `sql` tagged template operator.

---

## Direct Documentation Links

- [SQL Increment Value](https://orm.drizzle.team/docs/guides/incrementing-a-value)
- [SQL Decrement Value](https://orm.drizzle.team/docs/guides/decrementing-a-value)

---

## 1. Atomic SQL Increment Value

Instead of fetching a record into application memory, modifying the number, and writing it back (which introduces race conditions under concurrent updates), use `sql`${table.column} + ${amount}`` for an in-database atomic update.

```ts
import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";

// Increment stockQuantity by 25 and price by 500
const [updatedProduct] = await db
  .update(products)
  .set({
    stockQuantity: sql`${products.stockQuantity} + 25`,
    price: sql`${products.price} + 500`,
  })
  .where(eq(products.id, productId))
  .returning();
```

---

## 2. Atomic SQL Decrement Value

Similarly, decrement numeric columns atomically inside SQL statements using `sql`${table.column} - ${amount}``:

```ts
import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";

// Decrement stockQuantity by 10 and price by 200
const [updatedProduct] = await db
  .update(products)
  .set({
    stockQuantity: sql`${products.stockQuantity} - 10`,
    price: sql`${products.price} - 200`,
  })
  .where(eq(products.id, productId))
  .returning();
```

---

## Why Atomic Operations Matter

- **Concurrency & Race Conditions**: Prevents lost updates when multiple web requests increment or decrement stock/likes/balances simultaneously.
- **Performance**: Performs calculation directly inside PostgreSQL database engine without extra network roundtrips.

---

## Key Takeaways

1. **`sql` Tagged Template**: Use `sql\`${table.column} + ${value}\`` or `sql\`${table.column} - ${value}\``inside`.set()`.
2. **End-to-End Safety**: Pair with `.where()` to satisfy `eslint-plugin-drizzle` safety rules.
