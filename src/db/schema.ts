// import { integer, snakeCase, text, varchar } from "drizzle-orm/pg-core";
// import { timestamps, id } from "./utils";

// export const usersTable = snakeCase.table("users", {
//   id,
//   name: varchar({ length: 255 }).notNull(),
//   age: integer().notNull(),
//   fullName: text(),
//   email: varchar({ length: 255 }).notNull().unique(),
//   ...timestamps,
// });

import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { pgEnum, snakeCase } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";
import { generateUniqueString, id, timestamps } from "./utils";

export const rolesEnum = pgEnum("roles", ["guest", "user", "admin"]);

export const users = snakeCase.table(
  "users",
  {
    id,
    firstName: t.varchar({ length: 256 }),
    lastName: t.varchar({ length: 256 }),
    email: t.varchar().notNull(),
    invitee: t.integer().references((): AnyPgColumn => users.id),
    role: rolesEnum().default("guest"),
    ...timestamps,
  },
  (table) => [t.uniqueIndex("email_idx").on(table.email)],
);

export const posts = snakeCase.table(
  "posts",
  {
    id,
    slug: t.varchar().$default(() => generateUniqueString(16)),
    title: t.varchar({ length: 256 }),
    ownerId: t.integer().references(() => users.id),
    ...timestamps,
  },
  (table) => [
    t.uniqueIndex("slug_idx").on(table.slug),
    t.index("title_idx").on(table.title),
  ],
);

export const comments = snakeCase.table("comments", {
  id,
  text: t.varchar({ length: 256 }),
  postId: t.integer().references(() => posts.id),
  ownerId: t.integer().references(() => users.id),
  ...timestamps,
});
