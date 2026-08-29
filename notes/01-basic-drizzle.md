# 01. Basic Drizzle ORM CRUD Operations

This guide covers basic **Create, Read, Update, and Delete (CRUD)** operations using Drizzle ORM with PostgreSQL in a Bun environment.

---

## 1. Schema & Setup Overview

Before performing queries, table schemas and database instances are defined:

```ts
import { integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  age: integer().notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
});
```

---

## 2. Insert (Create)

Use `db.insert(table).values(...)` to insert new records. 

Adding `.returning()` returns the newly created record with auto-generated fields (like `id`).

```ts
import { db } from "./db";
import { usersTable } from "./db/schema";

export async function createUser(data: typeof usersTable.$inferInsert) {
  const [newUser] = await db
    .insert(usersTable)
    .values(data)
    .returning(); // Returns the created database record
  
  return newUser;
}
```

---

## 3. Select (Read)

### Selecting Specific Fields (Recommended)
Instead of using wildcard `SELECT *`, specify the exact columns to avoid fetching unused payload data.

```ts
export async function getUsers() {
  return await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      age: usersTable.age,
    })
    .from(usersTable);
}
```

### Filtering with `where()` & `eq()`

Use equality helper `eq()` from `drizzle-orm` inside `.where()`:

```ts
import { eq } from "drizzle-orm";

export async function getUserById(id: number) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));

  return user ?? null;
}
```

---

## 4. Update

Update matching records using `.update(table).set(...)` chained with `.where()`. Use `.returning()` to obtain the updated record.

```ts
export async function updateUser(id: number, data: Partial<typeof usersTable.$inferInsert>) {
  const [updatedUser] = await db
    .update(usersTable)
    .set(data)
    .where(eq(usersTable.id, id))
    .returning();

  return updatedUser ?? null;
}
```

---

## 5. Delete

Delete records using `.delete(table).where(...)`. You can check if the record exists prior to deletion or chain `.returning()` to inspect deleted rows.

```ts
export async function deleteUser(id: number) {
  // Check existence
  const [userExists] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));

  if (!userExists) {
    throw new Error("User doesn't exists");
  }

  // Delete & return deleted record
  const [deletedUser] = await db
    .delete(usersTable)
    .where(eq(usersTable.id, id))
    .returning();

  return deletedUser;
}
```

---

## Key Takeaways

1. **`returning()`**: Useful method on `insert`, `update`, and `delete` to get affected row data without making an extra `select` call.
2. **Explicit Selects**: Explicitly listing standard column selections (`.select({ id: usersTable.id, ... })`) is cleaner and more efficient than empty `.select()`.
3. **Type Safety**: Drizzle infer helper types like `typeof usersTable.$inferInsert` and `typeof usersTable.$inferSelect` provide end-to-end TypeScript safety.
