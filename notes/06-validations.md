# 06. Schema Validations with `drizzle-zod`

This guide covers integrating `zod` schema validation with Drizzle ORM models via `drizzle-zod`.

---

## Direct Documentation Links

- [Zod Integration Overview](https://orm.drizzle.team/docs/zod)
- [Install Dependencies](https://orm.drizzle.team/docs/zod#install-the-dependencies)
- [Select Schema](https://orm.drizzle.team/docs/zod#select-schema)
- [Insert Schema](https://orm.drizzle.team/docs/zod#insert-schema)
- [Update Schema](https://orm.drizzle.team/docs/zod#update-schema)
- [Refinements](https://orm.drizzle.team/docs/zod#refinements)
- [Factory Functions](https://orm.drizzle.team/docs/zod#factory-functions)
- [Data Type Reference](https://orm.drizzle.team/docs/zod#data-type-reference)

---

## 1. Installation

Install `drizzle-zod` and `zod`:

```bash
bun add drizzle-zod zod
```

---

## 2. Select Schema (`createSelectSchema`)

Generates a Zod schema matching the inferred selection type of a table (useful for API response validation).

```ts
import { createSelectSchema } from "drizzle-zod";
import { users } from "./db/schema";

export const userSelectSchema = createSelectSchema(users);

// Validate database query results
const user = userSelectSchema.parse(dbUserPayload);
```

---

## 3. Insert Schema (`createInsertSchema`) & Refinements

Generates a Zod schema matching the insertion requirements of a table. Column constraints like `.notNull()` or `.default()` are handled automatically.

Use the second argument callback or `.extend()` for custom Zod refinements.

```ts
import { createInsertSchema } from "drizzle-zod";
import { users } from "./db/schema";

export const userInsertSchema = createInsertSchema(users, {
  email: (schema) => schema.email("Must be a valid email address"),
  firstName: (schema) => schema.min(2, "First name must be at least 2 chars"),
});

// Validate user payload before insert
const payload = userInsertSchema.parse(requestBody);
```

---

## 4. Update Schema (`createUpdateSchema`)

Generates a Zod schema where all columns are optional (matching `Partial` update payloads).

```ts
import { createUpdateSchema } from "drizzle-zod";
import { products } from "./db/schema";

export const productUpdateSchema = createUpdateSchema(products, {
  price: (schema) => schema.gt(0, "Price must be positive"),
  stockQuantity: (schema) => schema.gte(0, "Stock cannot be negative"),
});

// Validate partial update request body
const patchPayload = productUpdateSchema.parse(patchBody);
```

---

## 5. Factory Functions & Data Type Mapping

`drizzle-zod` maps PostgreSQL data types automatically to Zod validators:

- `varchar` / `text` -> `z.string()`
- `integer` -> `z.number().int()`
- `timestamp` -> `z.date()` / `z.string()`
- `pgEnum` -> `z.enum([...])`

You can extend or refine any generated schema using standard Zod methods:

```ts
import { z } from "zod";

export const categoryInsertSchema = createInsertSchema(categories).extend({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),
});
```

---

## Key Takeaways

1. **End-to-End Type Safety**: `drizzle-zod` bridges database tables with runtime validation schemas for HTTP endpoints, forms, or RPCs.
2. **Specialized Factory Functions**: Use `createSelectSchema` for read data, `createInsertSchema` for creation payloads, and `createUpdateSchema` for partial updates.
3. **Seamless Overrides**: Override individual column validators directly inside `createInsertSchema(table, { column: (s) => s.refinement() })`.
