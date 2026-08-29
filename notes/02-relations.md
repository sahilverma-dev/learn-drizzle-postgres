# 02. Drizzle ORM Relations & Relational Queries (`defineRelations`)

This guide covers defining and querying table relations in Drizzle ORM, highlighting both traditional **SQL-like Joins** and the relational **Relational Query API (RQB)** powered by `defineRelations`.

---

## Direct Documentation Links

- [Relations Overview](https://orm.drizzle.team/docs/relations)
- [one()](https://orm.drizzle.team/docs/relations#one)
- [many()](https://orm.drizzle.team/docs/relations#many)
- [One-to-One](https://orm.drizzle.team/docs/relations#one-to-one)
- [One-to-Many](https://orm.drizzle.team/docs/relations#one-to-many)
- [Many-to-Many](https://orm.drizzle.team/docs/relations#many-to-many)
- [Predefined Filters](https://orm.drizzle.team/docs/relations#predefined-filters)
- [Relations Parts](https://orm.drizzle.team/docs/relations#relations-parts)
- [Performance](https://orm.drizzle.team/docs/relations#performance)
- [Foreign Keys](https://orm.drizzle.team/docs/relations#foreign-keys)
- [Disambiguating Relations](https://orm.drizzle.team/docs/relations#disambiguating-relations)

---

## 1. Defining Relations with `defineRelations`

In Drizzle V2+, `defineRelations` is the recommended way to declare relations between schemas. It decouples relations from schema definitions, making complex models cleaner and easier to maintain.

### Central Relations Setup (`src/db/index.ts`)

```ts
import { drizzle } from "drizzle-orm/node-postgres";
import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

const relations = defineRelations(schema, (r) => ({
  users: {
    // 1-to-1 / Self-referencing (Invited by)
    invitedBy: r.one.users({
      from: r.users.invitee,
      to: r.users.id,
    }),

    // 1-to-many (Invited users)
    invitedUsers: r.many.users({
      from: r.users.id,
      to: r.users.invitee,
    }),

    // 1-to-many: Users -> Posts & Comments
    posts: r.many.posts(),
    comments: r.many.comments(),
  },

  posts: {
    // Many-to-1: Post belongs to an Owner (User)
    owner: r.one.users({
      from: r.posts.ownerId,
      to: r.users.id,
    }),

    // 1-to-many: Post has many Comments
    comments: r.many.comments(),
  },

  comments: {
    // Many-to-1: Comment belongs to Post
    post: r.one.posts({
      from: r.comments.postId,
      to: r.posts.id,
    }),

    // Many-to-1: Comment belongs to User
    owner: r.one.users({
      from: r.comments.ownerId,
      to: r.users.id,
    }),
  },

  categories: {
    // 1-to-many: Category has many Products
    products: r.many.products(),
  },

  products: {
    // Many-to-1: Product belongs to Category
    category: r.one.categories({
      from: r.products.categoryId,
      to: r.categories.id,
    }),

    // 1-to-many: Product has many ProductTags (Junction table)
    productTags: r.many.productTags(),
  },

  productTags: {
    // Many-to-1: ProductTag belongs to Product
    product: r.one.products({
      from: r.productTags.productId,
      to: r.products.id,
    }),
  },
}));

export const db = drizzle(process.env.DATABASE_URL!, {
  relations,
});
```

---

## 2. Relation Types Breakdown

### A. `r.one()` (One-to-One / Many-to-One)

`r.one()` defines a single relationship target. It requires explicit `from` (foreign key column) and `to` (referenced primary key column) configuration.

### B. `r.many()` (One-to-Many)

`r.many()` defines a target list relationship. When foreign key configurations match standard conventions, `r.many.tableName()` can infer the relation automatically.

### C. Many-to-Many via Junction Table

Many-to-many relationships are modeled by chaining `r.many()` and `r.one()` through a dedicated join/junction entity (`productTags`).

### D. Disambiguating Relations & Cycles

When multiple relations point between the same two tables (e.g. self-referencing `invitedBy` vs `invitedUsers`), explicitly specify `from` and `to` fields in `r.one` and `r.many` to disambiguate them.

---

## 3. Querying Relations (`db.query`)

### Option A: Standard SQL-like Joins (`db.select()`)

SQL-like queries give you granular control over exact SQL expressions and outputs.

```ts
import { eq } from "drizzle-orm";

const postsWithComments = await db
  .select({
    postId: posts.id,
    postTitle: posts.title,
    commentId: comments.id,
    commentText: comments.text,
  })
  .from(posts)
  .leftJoin(comments, eq(posts.id, comments.postId));
```

---

### Option B: Relational Queries (`db.query`)

When `defineRelations` is registered on the client instance, `db.query` unlocks nested object fetching (`with`).

#### Fetching Users with One-to-Many & One-to-One Relations

```ts
const usersData = await db.query.users.findMany({
  with: {
    posts: true,
    comments: true,
    invitedBy: true, // Self-reference 1-to-1
    invitedUsers: true, // Self-reference 1-to-many
  },
  limit: 5,
});
```

#### Predefined Filters & Sorting on Relations

```ts
const usersWithFilteredPosts = await db.query.users.findMany({
  with: {
    posts: {
      limit: 2,
      orderBy: (posts, { desc }) => [desc(posts.createdAt)],
    },
  },
  limit: 5,
});
```

#### Many-to-Many Queries (Products -> ProductTags)

```ts
const productsWithTags = await db.query.products.findMany({
  with: {
    category: true,
    productTags: {
      with: {
        product: false, // Disambiguate to prevent cyclic queries
      },
    },
  },
  limit: 5,
});
```

---

## Performance & Optimization

- **Single Query Generation**: Drizzle converts nested `with` clauses into optimized single SQL queries, eliminating N+1 query overhead.
- **Selective Payloads**: Turn off unneeded nested relations (`product: false`) to avoid retrieving cyclic or redundant payloads.

---

## Key Takeaways

1. **`defineRelations`**: Decouples relationships from individual table definitions into a central schema builder, standard in modern Drizzle.
2. **Relational Query Builder (`db.query`)**: Simplifies fetching nested relational payloads without manually joining tables and restructuring flat arrays.
3. **ORM-like Syntax Recommendation**: It is recommended to use the ORM-like relational syntax (`db.query`) because it easily yields structured, nested objects when querying related entities, whereas manual SQL-like `joins` can produce duplicate row data or require heavy alias handling to structure.
4. **Flexible Seeding**: `@faker-js/faker` generates mock data for one-to-one, one-to-many, and self-referential table configurations cleanly.
