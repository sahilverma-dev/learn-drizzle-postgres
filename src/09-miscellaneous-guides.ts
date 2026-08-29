import { count, countDistinct, eq, getColumns, not, sql } from "drizzle-orm";
import { db } from "./db";
import { categories, products, users } from "./db/schema";

async function runMiscellaneousGuides() {
  console.log("⚡ Executing 09-miscellaneous-guides examples...\n");

  // ==========================================
  // 1. Include or Exclude Columns in Query
  // https://orm.drizzle.team/docs/guides/include-or-exclude-columns
  // ==========================================
  console.log("--- 1. Include or Exclude Columns ---");

  // Exclude specific columns using new getColumns helper (replacing deprecated getTableColumns)
  const { deletedAt, updatedAt, ...usersPublicFields } = getColumns(users);

  const publicUsers = await db.select(usersPublicFields).from(users).limit(2);

  console.log("Public Users (excluded deletedAt & updatedAt):", publicUsers);

  // ==========================================
  // 2. SQL Toggle Boolean Field
  // https://orm.drizzle.team/docs/guides/toggling-a-boolean-field
  // ==========================================
  console.log("\n--- 2. SQL Toggle Value ---");

  // Toggle status / boolean or enum expression using sql`not(${field})` or conditional logic
  const [toggledCategory] = await db
    .update(categories)
    .set({
      // Toggle category status between active and pending using CASE sql
      status: sql`CASE WHEN ${categories.status} = 'active'::"status" THEN 'pending'::"status" ELSE 'active'::"status" END`,
    })
    .where(eq(categories.id, 1))
    .returning();

  console.log("Toggled Category Status:", toggledCategory);

  // ==========================================
  // 3. Count Rows
  // https://orm.drizzle.team/docs/guides/count-rows
  // ==========================================
  console.log("\n--- 3. Count Rows ---");

  // Count total products
  const countProductResult = await db
    .select({ totalProducts: count() })
    .from(products);
  const totalProducts = countProductResult[0]?.totalProducts ?? 0;

  // Count distinct categories in products
  const countCategoryResult = await db
    .select({ distinctCategories: countDistinct(products.categoryId) })
    .from(products);
  const distinctCategories = countCategoryResult[0]?.distinctCategories ?? 0;

  console.log("Product Statistics:", {
    totalProducts,
    distinctCategories,
  });

  // ==========================================
  // 4. Upsert Query (INSERT ... ON CONFLICT DO UPDATE)
  // https://orm.drizzle.team/docs/guides/upsert
  // ==========================================
  console.log("\n--- 4. Upsert Query ---");

  const upsertSku = `SKU-UPSERT-DEMO`;
  const categoryId = 1;

  // Insert initial record
  await db
    .insert(products)
    .values({
      sku: upsertSku,
      title: "Initial Product Title",
      price: 1500,
      stockQuantity: 10,
      categoryId,
    })
    .onConflictDoNothing({ target: products.sku });

  // Perform Upsert (ON CONFLICT ON sku DO UPDATE)
  const [upsertedProduct] = await db
    .insert(products)
    .values({
      sku: upsertSku,
      title: "Upserted Product Title",
      price: 1800,
      stockQuantity: 20,
      categoryId,
    })
    .onConflictDoUpdate({
      target: products.sku,
      set: {
        title: "Upserted Product Title (Updated via Upsert)",
        price: 1800,
        stockQuantity: sql`${products.stockQuantity} + 10`,
      },
    })
    .returning();

  console.log("Upsert Result:", upsertedProduct);

  // Clean up upsert product
  if (upsertedProduct) {
    await db.delete(products).where(eq(products.id, upsertedProduct.id));
  }
}

await runMiscellaneousGuides().catch(console.error);
