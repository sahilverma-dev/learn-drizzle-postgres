import { alias } from "drizzle-orm/pg-core";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  like,
  or,
  sql,
} from "drizzle-orm";
import { db } from "./db";
import { comments, posts, users } from "./db/schema";

async function runAccessDataExamples() {
  console.log("🚀 Running 03-access-data examples...\n");

  // ==========================================
  // 1. Query (Relational Query API / RQB)
  // https://orm.drizzle.team/docs/rqb
  // ==========================================
  console.log("--- 1. Query (RQB) ---");
  const usersWithRelations = await db.query.users.findMany({
    with: {
      posts: {
        limit: 2,
        orderBy: (posts, { desc }) => [desc(posts.createdAt)],
      },
      invitedBy: true,
      invitedUsers: true,
    },
    limit: 2,
  });
  console.log("RQB Users result:", JSON.stringify(usersWithRelations, null, 2));

  // ==========================================
  // 2. Select
  // https://orm.drizzle.team/docs/select
  // ==========================================
  console.log("\n--- 2. Select ---");
  const selectedUsers = await db
    .select({
      id: users.id,
      fullName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
      email: users.email,
    })
    .from(users)
    .limit(3);
  console.log("Select result:", selectedUsers);

  // ==========================================
  // 3. Insert
  // https://orm.drizzle.team/docs/insert
  // ==========================================
  console.log("\n--- 3. Insert ---");
  const [newInsertedUser] = await db
    .insert(users)
    .values({
      firstName: "Access",
      lastName: "Tester",
      email: `access.tester.${Date.now()}@example.com`,
      role: "user",
    })
    .returning();
  console.log("Insert result:", newInsertedUser);

  if (!newInsertedUser) {
    throw new Error("Failed to insert user");
  }

  // ==========================================
  // 4. Update
  // https://orm.drizzle.team/docs/update
  // ==========================================
  console.log("\n--- 4. Update ---");
  const [updatedUser] = await db
    .update(users)
    .set({
      role: "admin",
    })
    .where(eq(users.id, newInsertedUser.id))
    .returning();
  console.log("Update result:", updatedUser);

  // ==========================================
  // 5. Delete
  // https://orm.drizzle.team/docs/delete
  // ==========================================
  console.log("\n--- 5. Delete ---");
  const [deletedUser] = await db
    .delete(users)
    .where(eq(users.id, newInsertedUser.id))
    .returning();
  console.log("Delete result:", deletedUser);

  // ==========================================
  // 6. Filters & Operators
  // https://orm.drizzle.team/docs/operators
  // ==========================================
  console.log("\n--- 6. Filters & Operators ---");
  const filteredPosts = await db
    .select()
    .from(posts)
    .where(
      and(
        gt(posts.id, 0),
        or(like(posts.title, "%a%"), ilike(posts.title, "%the%")),
      ),
    )
    .limit(3);
  console.log("Filtered posts:", filteredPosts);

  // ==========================================
  // 7. Utils (Aggregating, Ordering, Helpers)
  // https://orm.drizzle.team/docs/query-utils
  // ==========================================
  console.log("\n--- 7. Utils ---");
  const userPostCounts = await db
    .select({
      ownerId: posts.ownerId,
      totalPosts: count(posts.id),
    })
    .from(posts)
    .groupBy(posts.ownerId)
    .orderBy(desc(count(posts.id)))
    .limit(3);
  console.log("User post counts (Utils):", userPostCounts);

  // ==========================================
  // 8. Joins
  // https://orm.drizzle.team/docs/joins
  // ==========================================
  console.log("\n--- 8. Joins ---");
  const joinedData = await db
    .select({
      userFirstName: users.firstName,
      postTitle: posts.title,
      commentText: comments.text,
    })
    .from(users)
    .innerJoin(posts, eq(users.id, posts.ownerId))
    .leftJoin(comments, eq(posts.id, comments.postId))
    .limit(3);
  console.log("Joined data result:", joinedData);

  // ==========================================
  // 9. Aliases (Self-joins)
  // https://orm.drizzle.team/docs/aliases
  // ==========================================
  console.log("\n--- 9. Aliases ---");
  const inviter = alias(users, "inviter");
  const inviteeUser = alias(users, "inviteeUser");

  const invitationPairs = await db
    .select({
      invitedUser: inviteeUser.firstName,
      invitedBy: inviter.firstName,
    })
    .from(inviteeUser)
    .innerJoin(inviter, eq(inviteeUser.invitee, inviter.id))
    .limit(3);
  console.log("Aliases (Self-join invitation pairs):", invitationPairs);

  // ==========================================
  // 10. Magic SQL Operator (`sql`)
  // https://orm.drizzle.team/docs/sql
  // ==========================================
  console.log("\n--- 10. Magic SQL Operator ---");
  const customSqlResult = await db
    .select({
      id: users.id,
      computedField: sql<string>`UPPER(${users.firstName}) || '_' || ${users.id}`.as(
        "computed_field",
      ),
    })
    .from(users)
    .limit(3);
  console.log("Magic SQL result:", customSqlResult);

  // ==========================================
  // 11. SQL Comments
  // https://orm.drizzle.team/docs/sql-comments
  // ==========================================
  console.log("\n--- 11. SQL Comments ---");
  const commentedQuery = await db
    .select({
      id: users.id,
      email: users.email,
      commentNote: sql`/* App: learn-drizzle | Action: Fetching single user */ 'commented_query'`,
    })
    .from(users)
    .limit(1);
  console.log("SQL Comments query result:", commentedQuery);
}

await runAccessDataExamples().catch(console.error);
