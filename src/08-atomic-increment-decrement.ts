import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";

async function runAtomicNumericOperations() {
  console.log("⚡ Executing 08-atomic-increment-decrement examples...\n");

  // 1. Setup a initial product for demo
  const sku = `SKU-INC-${Date.now()}`;
  const [createdProduct] = await db
    .insert(products)
    .values({
      title: "Atomic Operation Test Product",
      sku,
      price: 1000, // $10.00 in cents
      stockQuantity: 100,
      categoryId: 1,
    })
    .returning();

  if (!createdProduct) {
    throw new Error(
      "Failed to insert initial product for atomic operations demo",
    );
  }

  console.log("Initial Product State:", {
    id: createdProduct.id,
    price: createdProduct.price,
    stockQuantity: createdProduct.stockQuantity,
  });

  // ==========================================
  // 1. SQL Increment Value
  // https://orm.drizzle.team/docs/guides/incrementing-a-value
  // ==========================================
  console.log("\n--- 1. Atomic SQL Increment Value ---");
  // Increment stockQuantity by 25 using sql`` helper
  const [incrementedProduct] = await db
    .update(products)
    .set({
      stockQuantity: sql`${products.stockQuantity} + 25`,
      price: sql`${products.price} + 500`, // Price increase by $5.00
    })
    .where(eq(products.id, createdProduct.id))
    .returning();

  if (!incrementedProduct) {
    throw new Error("Failed to increment product");
  }

  console.log("Product after Increment (+25 stock, +500 price):", {
    id: incrementedProduct.id,
    price: incrementedProduct.price,
    stockQuantity: incrementedProduct.stockQuantity,
  });

  // ==========================================
  // 2. SQL Decrement Value
  // https://orm.drizzle.team/docs/guides/decrementing-a-value
  // ==========================================
  console.log("\n--- 2. Atomic SQL Decrement Value ---");
  // Decrement stockQuantity by 10 using sql`` helper
  const [decrementedProduct] = await db
    .update(products)
    .set({
      stockQuantity: sql`${products.stockQuantity} - 10`,
      price: sql`${products.price} - 200`, // Price discount by $2.00
    })
    .where(eq(products.id, createdProduct.id))
    .returning();

  if (!decrementedProduct) {
    throw new Error("Failed to decrement product");
  }

  console.log("Product after Decrement (-10 stock, -200 price):", {
    id: decrementedProduct.id,
    price: decrementedProduct.price,
    stockQuantity: decrementedProduct.stockQuantity,
  });

  // Clean up test product
  await db.delete(products).where(eq(products.id, createdProduct.id));
  console.log("\n🧹 Cleaned up test product.");
}

await runAtomicNumericOperations().catch(console.error);
