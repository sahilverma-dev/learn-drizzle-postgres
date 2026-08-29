# 05. Seeding Database with `drizzle-seed`

This guide covers database seeding using Drizzle's official `drizzle-seed` library.

---

## Direct Documentation Links

- [Installation](https://orm.drizzle.team/docs/seed-overview#installation)
- [Basic Usage](https://orm.drizzle.team/docs/seed-overview#basic-usage)
- [Options](https://orm.drizzle.team/docs/seed-overview#options)
- [Reset Database](https://orm.drizzle.team/docs/seed-overview#reset-database)
- [Refinements](https://orm.drizzle.team/docs/seed-overview#refinements)
- [Weighted Random](https://orm.drizzle.team/docs/seed-overview#weighted-random)
- [Complex Example](https://orm.drizzle.team/docs/seed-overview#complex-example)
- [Limitations](https://orm.drizzle.team/docs/seed-overview#limitations)

---

## 1. Installation

Install `drizzle-seed` into your project:

```bash
bun add drizzle-seed
```

---

## 2. Basic Usage & Resetting Database

`seed(db, schema, options)` populates entities automatically based on schema column types.

Pass `{ reset: true }` to truncate/reset existing data before populating.

```ts
import { seed } from "drizzle-seed";
import { db } from "./db";
import * as schema from "./db/schema";

await seed(db, schema, { reset: true });
```

---

## 3. Refinements & Custom Generators

Use `.refine((f) => ({ ... }))` to customize generator functions, field values, and counts for individual tables.

```ts
await seed(db, schema, { reset: true }).refine((f) => ({
  users: {
    count: 10,
    columns: {
      firstName: f.firstName(),
      lastName: f.lastName(),
      email: f.email(),
    },
  },
}));
```

---

## 4. Weighted Random Seeding

Assign probabilities to generated values using `f.weightedRandom(...)`:

```ts
role: f.weightedRandom([
  { weight: 0.7, value: f.valuesFromArray({ values: ["user"] }) },
  { weight: 0.2, value: f.valuesFromArray({ values: ["guest"] }) },
  { weight: 0.1, value: f.valuesFromArray({ values: ["admin"] }) },
]),
```

---

## 5. Complex Example (Relational & Numbered Ranges)

```ts
await seed(db, schema, { reset: true }).refine((f) => ({
  categories: {
    count: 5,
    columns: {
      name: f.valuesFromArray({
        values: ["Electronics", "Clothing", "Books", "Home", "Sports"],
      }),
      slug: f.slug(),
    },
  },
  products: {
    count: 15,
    columns: {
      title: f.productName(),
      price: f.int({ minValue: 500, maxValue: 15000 }), // Price in cents
      stockQuantity: f.int({ minValue: 0, maxValue: 200 }),
    },
  },
}));
```

---

## Limitations

- `drizzle-seed` relies on schema definitions and relations configured in your project.
- Custom database-level trigger logic or non-standard SQL constraints may require explicit refinement definitions.

---

## Key Takeaways

1. **Official Seeding Tool**: `drizzle-seed` provides type-safe, deterministic, schema-aware seed generators.
2. **`reset: true`**: Conveniently clears existing database state before running seed scripts.
3. **Refinements**: Fine-tune specific fields with built-in mock generators (`firstName()`, `email()`, `slug()`, `productName()`, `int()`, etc.).
