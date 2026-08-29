// Basic drizzle CURD

import { eq } from "drizzle-orm";
import { db } from "./db";
import { usersTable } from "./db/schema";

// insert/create new user
// const [newUser] = await db
//   .insert(usersTable)
//   .values({
//     age: 69,
//     email: "fake@mail.com",
//     name: "New User",
//   })
//   .returning(); // this will return newly created record

// console.log(newUser);

// select all users from
// const users = await db.select().from(usersTable); // empty select will use * to select attributes from the table which is not recommended
// console.log(users);
// const users = await db
//   .select({
//     id: usersTable.id,
//     name: usersTable.name,
//   })
//   .from(usersTable); // use this instead
// console.log(users);

// update the user
// const [updatedUser] = await db
//   .update(usersTable)
//   .set({
//     name: "Name updated",
//   })
//   .where(eq(usersTable.id, 2))
//   .returning();

// console.log(updatedUser);

// delete the user
try {
  const userId = 1;
  const [userExists] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));

  if (!userExists) throw Error("User doesn't exists");
  const [deletedUser] = await db
    .delete(usersTable)
    .where(eq(usersTable.id, userId))
    .returning();

  console.log("User deleted", deletedUser);
} catch (error) {
  console.log("Error while deleting the user");
}
