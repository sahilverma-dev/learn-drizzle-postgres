import { faker } from "@faker-js/faker";
import { sql } from "drizzle-orm";
import { db } from "./db";
import {
  categories,
  comments,
  posts,
  products,
  productTags,
  users,
} from "./db/schema";

// ==========================================
// 1. Reset Database Helper
// https://orm.drizzle.team/docs/seed-overview#reset-database
// ==========================================
async function resetDatabase() {
  console.log("🧹 Resetting database tables...");
  await db.execute(
    sql`TRUNCATE TABLE product_tags, products, categories, comments, posts, users RESTART IDENTITY CASCADE;`,
  );
}

// ==========================================
// 2. Weighted Random Helper
// https://orm.drizzle.team/docs/seed-overview#weighted-random
// ==========================================
function getWeightedRole(): "user" | "guest" | "admin" {
  const rand = Math.random();
  if (rand < 0.7) return "user";
  if (rand < 0.9) return "guest";
  return "admin";
}

async function runSeeding() {
  console.log("🌱 Seeding database...\n");

  // 1. Reset database state
  await resetDatabase();

  // 2. Seed Users with Weighted Random roles & Refinements
  console.log("\n--- 1. Seeding Users (Refinements & Weighted Random) ---");
  const usersData = Array.from({ length: 10 }).map(() => ({
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    role: getWeightedRole(),
  }));

  const createdUsers = await db.insert(users).values(usersData).returning();
  console.log(`Seeded ${createdUsers.length} users.`);

  // 3. Seed Categories
  console.log("\n--- 2. Seeding Categories ---");
  const categoriesData = [
    "Electronics",
    "Clothing",
    "Books",
    "Home",
    "Sports",
  ].map((name) => ({
    name,
    slug: faker.helpers.slugify(name.toLowerCase()) + "-" + Date.now(),
    status: "active" as const,
  }));

  const createdCategories = await db
    .insert(categories)
    .values(categoriesData)
    .returning();
  console.log(`Seeded ${createdCategories.length} categories.`);

  // 4. Complex Example: Seed Products, Product Tags, Posts, Comments
  console.log("\n--- 3. Seeding Products & Product Tags ---");
  const productsData = Array.from({ length: 15 }).map(() => ({
    title: faker.commerce.productName(),
    sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
    price: parseInt(faker.commerce.price({ min: 500, max: 15000 })),
    stockQuantity: faker.number.int({ min: 0, max: 200 }),
    categoryId: faker.helpers.arrayElement(createdCategories).id,
  }));

  const createdProducts = await db
    .insert(products)
    .values(productsData)
    .returning();

  const tagsData = createdProducts.flatMap((product) => [
    { productId: product.id, tag: "featured" },
    {
      productId: product.id,
      tag: faker.helpers.arrayElement(["sale", "new", "bestseller"]),
    },
  ]);

  await db.insert(productTags).values(tagsData);
  console.log(
    `Seeded ${createdProducts.length} products and ${tagsData.length} tags.`,
  );

  console.log("\n--- 4. Seeding Posts & Comments ---");
  const postsData = Array.from({ length: 20 }).map(() => ({
    title: faker.lorem.sentence(),
    ownerId: faker.helpers.arrayElement(createdUsers).id,
  }));

  const createdPosts = await db.insert(posts).values(postsData).returning();

  const commentsData = Array.from({ length: 30 }).map(() => ({
    text: faker.lorem.sentence(),
    postId: faker.helpers.arrayElement(createdPosts).id,
    ownerId: faker.helpers.arrayElement(createdUsers).id,
  }));

  await db.insert(comments).values(commentsData);
  console.log(
    `Seeded ${createdPosts.length} posts and ${commentsData.length} comments.`,
  );

  console.log("\n✅ Seeding completed successfully!");
}

await runSeeding().catch(console.error);
