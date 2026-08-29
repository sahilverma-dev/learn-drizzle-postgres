# 03. Access Your Data

This guide covers all key methods and patterns for accessing and manipulating data in Drizzle ORM.

---

## Direct Documentation Links

* [Query (Relational Query API / RQB)](https://orm.drizzle.team/docs/rqb)
* [Select](https://orm.drizzle.team/docs/select)
* [Insert](https://orm.drizzle.team/docs/insert)
* [Update](https://orm.drizzle.team/docs/update)
* [Delete](https://orm.drizzle.team/docs/delete)
* [Filters & Operators](https://orm.drizzle.team/docs/operators)
* [Utils & Aggregations](https://orm.drizzle.team/docs/query-utils)
* [Joins](https://orm.drizzle.team/docs/joins)
* [Aliases](https://orm.drizzle.team/docs/aliases)
* [Magic SQL Operator (`sql`)](https://orm.drizzle.team/docs/sql)
* [SQL Comments](https://orm.drizzle.team/docs/sql-comments)

---

## 1. Relational Queries (`db.query` / RQB)

The Relational Query API provides a clean way to fetch nested relational data structures using `with`.

```ts
const usersWithRelations = await db.query.users.findMany({
  with: {
    posts: {
      limit: 2,
      orderBy: (posts, { desc }) => [desc(posts.createdAt)],
    },
    invitedBy: true,
    invitedUsers: true,
  },
  limit: 5,
});
```

---

## 2. Select Queries (`db.select()`)

Select specific columns or compute values on the fly.

```ts
import { sql } from "drizzle-orm";

const selectedUsers = await db
  .select({
    id: users.id,
    fullName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
    email: users.email,
  })
  .from(users);
```

---

## 3. Insert Operations (`db.insert()`)

Insert new rows and receive created data back using `.returning()`.

```ts
const [newUser] = await db
  .insert(users)
  .values({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    role: "user",
  })
  .returning();
```

---

## 4. Update Operations (`db.update()`)

Modify matching records with `.set()` and `.where()`.

```ts
const [updatedUser] = await db
  .update(users)
  .set({ role: "admin" })
  .where(eq(users.id, newUser.id))
  .returning();
```

---

## 5. Delete Operations (`db.delete()`)

Delete records using `.where()`.

```ts
const [deletedUser] = await db
  .delete(users)
  .where(eq(users.id, userId))
  .returning();
```

---

## 6. Filters & Operators

Combine conditions using `and()`, `or()`, `eq()`, `gt()`, `like()`, `ilike()`, `inArray()`, etc.

```ts
import { and, gt, ilike, like, or } from "drizzle-orm";

const filteredPosts = await db
  .select()
  .from(posts)
  .where(
    and(
      gt(posts.id, 0),
      or(like(posts.title, "%a%"), ilike(posts.title, "%the%"))
    )
  );
```

---

## 7. Utils & Aggregations

Use aggregation helpers like `count()`, `sum()`, `avg()`, along with `groupBy()` and `orderBy()`.

```ts
import { count, desc } from "drizzle-orm";

const userPostCounts = await db
  .select({
    ownerId: posts.ownerId,
    totalPosts: count(posts.id),
  })
  .from(posts)
  .groupBy(posts.ownerId)
  .orderBy(desc(count(posts.id)));
```

---

## 8. Explicit SQL Joins

Perform relational joins (`innerJoin`, `leftJoin`, `rightJoin`, `fullJoin`).

```ts
const joinedData = await db
  .select({
    userFirstName: users.firstName,
    postTitle: posts.title,
    commentText: comments.text,
  })
  .from(users)
  .innerJoin(posts, eq(users.id, posts.ownerId))
  .leftJoin(comments, eq(posts.id, comments.postId));
```

---

## 9. Aliases (Self-Joins)

Use `alias()` from `drizzle-orm/pg-core` to join a table with itself (e.g. self-referential relations like `invitee`).

```ts
import { alias } from "drizzle-orm/pg-core";

const inviter = alias(users, "inviter");
const inviteeUser = alias(users, "inviteeUser");

const invitationPairs = await db
  .select({
    invitedUser: inviteeUser.firstName,
    invitedBy: inviter.firstName,
  })
  .from(inviteeUser)
  .innerJoin(inviter, eq(inviteeUser.invitee, inviter.id));
```

---

## 10. Magic SQL Operator (`sql`)

The `sql` tagged template literal allows writing raw SQL snippets safely without losing type safety or parameters.

```ts
import { sql } from "drizzle-orm";

const customSqlResult = await db
  .select({
    id: users.id,
    computedField: sql<string>`UPPER(${users.firstName}) || '_' || ${users.id}`.as("computed_field"),
  })
  .from(users);
```

---

## 11. SQL Comments

Append diagnostic metadata or query tags to generated SQL using `.$comment()`.

```ts
const commentedQuery = await db
  .select()
  .from(users)
  .limit(1)
  .$comment("App: learn-drizzle | Action: Fetching benchmark single user");
```

---

## Key Takeaways

1. **Relational vs SQL-like**: Use `db.query` (RQB) for hierarchical nested objects and `db.select()` for tabular projections or manual join logic.
2. **Type Safety**: Raw SQL fragments wrapped in `sql<T>...` preserve strong TypeScript inference across queries.
3. **Debugging**: `.$comment()` allows tracing database queries back to specific app features or telemetry logs.
