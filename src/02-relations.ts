// Read this for better understanding of relations and normalizations
//  https://orm.drizzle.team/docs/relations-schema-declaration

import { faker } from "@faker-js/faker";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { comments, posts, users } from "./db/schema";

async function seedData() {
  console.log("🌱 Seeding dummy data with Faker JS...");

  // 1. Create Users (including invitee relationships)
  const initialUsersData = Array.from({ length: 5 }).map(() => ({
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    role: faker.helpers.arrayElement(["guest", "user", "admin"] as const),
  }));

  const createdUsers = await db
    .insert(users)
    .values(initialUsersData)
    .returning();

  // Create users invited by existing users
  if (createdUsers.length > 0) {
    const invitedUsersData = Array.from({ length: 3 }).map(() => ({
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email().toLowerCase(),
      role: "user" as const,
      invitee: faker.helpers.arrayElement(createdUsers).id,
    }));

    const extraUsers = await db
      .insert(users)
      .values(invitedUsersData)
      .returning();

    createdUsers.push(...extraUsers);
  }

  // 2. Create Posts owned by Users
  const postsData = Array.from({ length: 8 }).map(() => ({
    title: faker.lorem.sentence(),
    ownerId: faker.helpers.arrayElement(createdUsers).id,
  }));

  const createdPosts = await db.insert(posts).values(postsData).returning();

  // 3. Create Comments on Posts by Users
  const commentsData = Array.from({ length: 15 }).map(() => ({
    text: faker.lorem.sentence(),
    postId: faker.helpers.arrayElement(createdPosts).id,
    ownerId: faker.helpers.arrayElement(createdUsers).id,
  }));

  await db.insert(comments).values(commentsData);

  console.log("✅ Data seeded successfully!");
}

async function main() {
  await seedData();

  // SQL like query
  // Access your data
  const postsWithCommentsSQL = await db
    .select({
      postId: posts.id,
      postTitle: posts.title,
      commentId: comments.id,
      commentText: comments.text,
      commentAuthorId: comments.ownerId,
    })
    .from(posts)
    .leftJoin(comments, eq(posts.id, comments.postId))
    .where(eq(posts.id, 10));

  console.log("SQL-like join result sample:", postsWithCommentsSQL);

  /*
  SELECT *
  FROM "posts"
  LEFT JOIN "comments" ON "posts"."id" = "comments"."post_id" # we are using snakeCase on the schema file
  WHERE "posts"."id" = 10

  */

  // ORM like query
  // To use orm like syntax you've to use `defineRelations` and pass the relations to db client
  const result = await db.query.users.findMany({
    with: {
      posts: true,
      comments: true,
      invitedBy: true,
      invitedUsers: true,
    },
    limit: 3,
  });

  console.log(
    "Relational query result sample (db.query.users):",
    JSON.stringify(result, null, 2),
  );

  // Fetch posts with their owner details and comments
  const postsWithAuthorAndComments = await db.query.posts.findMany({
    with: {
      owner: true,
      comments: {
        with: {
          owner: true,
        },
      },
    },
    limit: 2,
  });

  console.log(
    "Relational query result sample (db.query.posts):",
    JSON.stringify(postsWithAuthorAndComments, null, 2),
  );
}

await main().catch(console.error);
