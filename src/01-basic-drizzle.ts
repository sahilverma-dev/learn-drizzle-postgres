// Basic drizzle CRUD

import { eq } from "drizzle-orm";
import { db } from "./db";
import { users as usersTable } from "./db/schema";

export type NewUser = typeof usersTable.$inferInsert;
export type User = typeof usersTable.$inferSelect;

// 1. Create user
export async function createUser(data: NewUser): Promise<User> {
  const [newUser] = await db.insert(usersTable).values(data).returning();
  if (!newUser) {
    throw new Error("Failed to create user");
  }
  return newUser;
}

// 2. Select users
export async function getUsers() {
  return await db
    .select({
      id: usersTable.id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
    })
    .from(usersTable);
}

// 3. Select user by id
export async function getUserById(id: number) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));
  return user ?? null;
}

// 4. Update user
export async function updateUser(
  id: number,
  data: Partial<Omit<NewUser, "id">>,
) {
  const [updatedUser] = await db
    .update(usersTable)
    .set(data)
    .where(eq(usersTable.id, id))
    .returning();
  return updatedUser ?? null;
}

// 5. Delete user
export async function deleteUser(id: number): Promise<User> {
  const [userExists] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));

  if (!userExists) {
    throw new Error("User doesn't exists");
  }

  const [deletedUser] = await db
    .delete(usersTable)
    .where(eq(usersTable.id, id))
    .returning();

  if (!deletedUser) {
    throw new Error("Failed to delete user");
  }

  return deletedUser;
}
