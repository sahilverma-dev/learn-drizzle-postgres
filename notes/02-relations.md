# 02. Drizzle ORM Relations & Relational Queries (`defineRelations`)

This guide covers defining and querying table relations in Drizzle ORM, highlighting both traditional **SQL-like Joins** and the relational **RAG / Relational Query API** powered by `defineRelations`.

---

## 1. Defining Relations with `defineRelations`

In Drizzle V2+, `defineRelations` is the recommended way to declare relations between schemas. It decouples relations from schema definitions, making complex models cleaner and easier to maintain.

### Example Setup (`src/db/index.ts`)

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
}));

export const db = drizzle(process.env.DATABASE_URL!, {
  relations,
});
```

---

## 2. Populating Test Data with `@faker-js/faker`

You can use `@faker-js/faker` to mock users, posts, and comments.

```ts
import { faker } from "@faker-js/faker";
import { db } from "./db";
import { comments, posts, users } from "./db/schema";

export async function seedData() {
  // 1. Insert initial Users
  const initialUsers = await db
    .insert(users)
    .values(
      Array.from({ length: 5 }).map(() => ({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email().toLowerCase(),
        role: faker.helpers.arrayElement(["guest", "user", "admin"] as const),
      })),
    )
    .returning();

  // 2. Insert Users invited by existing Users (Self-referencing relation)
  const invitedUsers = await db
    .insert(users)
    .values(
      Array.from({ length: 3 }).map(() => ({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email().toLowerCase(),
        role: "user" as const,
        invitee: faker.helpers.arrayElement(initialUsers).id,
      })),
    )
    .returning();

  const allUsers = [...initialUsers, ...invitedUsers];

  // 3. Insert Posts
  const createdPosts = await db
    .insert(posts)
    .values(
      Array.from({ length: 8 }).map(() => ({
        title: faker.lorem.sentence(),
        ownerId: faker.helpers.arrayElement(allUsers).id,
      })),
    )
    .returning();

  // 4. Insert Comments
  await db.insert(comments).values(
    Array.from({ length: 15 }).map(() => ({
      text: faker.lorem.sentence(),
      postId: faker.helpers.arrayElement(createdPosts).id,
      ownerId: faker.helpers.arrayElement(allUsers).id,
    })),
  );
}
```

---

## 3. Querying Relations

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

#### Fetching Users with Nested Posts and Comments

```ts
const usersData = await db.query.users.findMany({
  with: {
    posts: true,
    comments: true,
    invitedBy: true, // Self-reference: User who invited them
    invitedUsers: true, // Users invited by them
  },
  limit: 5,
});
```

#### Multi-level Nested Queries (Posts -> Comments -> Author)

```ts
const postsWithDetails = await db.query.posts.findMany({
  with: {
    owner: true,
    comments: {
      with: {
        owner: true, // Fetch owner of each comment
      },
    },
  },
  limit: 5,
});
```

---

## Reference Docs:

https://orm.drizzle.team/docs/relations

---

## Key Takeaways

1. **`defineRelations`**: Decouples relationships from individual table definitions into a central schema builder, standard in modern Drizzle.
2. **Relational Query Builder (`db.query`)**: Simplifies fetching nested relational payloads without manually joining tables and restructuring flat arrays.
3. **ORM-like Syntax Recommendation**: It is recommended to use the ORM-like relational syntax (`db.query`) because it easily yields structured, nested objects when querying related entities, whereas manual SQL-like `joins` can produce duplicate row data or require heavy alias handling to structure.
4. **Flexible Seeding**: `@faker-js/faker` generates mock data for one-to-one, one-to-many, and self-referential table configurations cleanly.
