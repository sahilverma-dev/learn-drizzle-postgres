// ESLint Drizzle Plugin Rule Demonstration File
// https://orm.drizzle.team/docs/eslint-plugin

import { eq } from "drizzle-orm";
import { db } from "./db";
import { users } from "./db/schema";

async function demonstrateEslintRules() {
  console.log("⚡ Checking ESLint Drizzle Plugin rules...\n");

  // Rule 1: drizzle/enforce-delete-with-where
  // Requires delete queries to include a .where() clause to prevent accidental full table wipeouts
  // ❌ Unsafe example: await db.delete(users); -> Tripped by eslint-plugin-drizzle
  const deletedUsers = await db
    .delete(users)
    .where(eq(users.id, 999999))
    .returning();

  console.log("Safe delete with where executed:", deletedUsers);

  // Rule 2: drizzle/enforce-update-with-where
  // Requires update queries to include a .where() clause to prevent accidental full table updates
  // ❌ Unsafe example: await db.update(users).set({ role: "guest" }); -> Tripped by eslint-plugin-drizzle
  const updatedUsers = await db
    .update(users)
    .set({ role: "guest" })
    .where(eq(users.id, 999999))
    .returning();

  console.log("Safe update with where executed:", updatedUsers);
}

await demonstrateEslintRules().catch(console.error);
