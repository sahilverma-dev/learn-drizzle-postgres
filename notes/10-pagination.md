# 10. Pagination Strategies (Limit/Offset & Cursor-Based)

This guide covers implementing both Limit/Offset and Cursor-based pagination in Drizzle ORM.

---

## Direct Documentation Links

- [SQL Limit/Offset Pagination](https://orm.drizzle.team/docs/guides/limit-offset-pagination)
- [SQL Cursor-Based Pagination](https://orm.drizzle.team/docs/guides/cursor-based-pagination)

---

## 1. Limit / Offset Pagination

Limit/Offset pagination uses `.limit()` and `.offset()` to jump directly to target result pages.

```ts
import { asc } from "drizzle-orm";
import { products } from "./db/schema";

const page = 2;
const pageSize = 10;
const offset = (page - 1) * pageSize;

const paginatedProducts = await db
  .select()
  .from(products)
  .orderBy(asc(products.id))
  .limit(pageSize)
  .offset(offset);
```

### When to use Limit / Offset

- Small datasets or admin data tables.
- Need to jump directly to arbitrary page numbers (e.g. Page 5).

---

## 2. Cursor-Based Pagination

Cursor-based pagination uses unique, ordered column values (like `createdAt` + `id`) from the last item of the previous page to query the next batch.

```ts
import { asc, gt, or, sql } from "drizzle-orm";
import { products } from "./db/schema";

// Last item from previous page (Cursor)
const cursor = {
  createdAt: lastItem.createdAt,
  id: lastItem.id,
};

const nextPageProducts = await db
  .select()
  .from(products)
  .where(
    or(
      gt(products.createdAt, cursor.createdAt),
      sql`(${products.createdAt} = ${cursor.createdAt} AND ${products.id} > ${cursor.id})`,
    ),
  )
  .orderBy(asc(products.createdAt), asc(products.id))
  .limit(10);
```

### When to use Cursor-Based Pagination

- Large production datasets or infinite scroll feeds.
- Prevents missing/duplicate records when items are inserted/deleted concurrently.
- Highly performant because it leverages B-Tree database indexes directly.

---

## Key Takeaways

1. **Limit / Offset**: Simple to implement, but becomes slow on deep offsets (`OFFSET 100000`) and prone to missing/duplicate items on concurrent writes.
2. **Cursor-Based**: Consistent performance on large datasets and resilient to concurrent record modifications.
