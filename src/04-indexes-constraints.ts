import { faker } from "@faker-js/faker";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { categories, products, productTags } from "./db/schema";

async function main() {
  console.log("⚡ Executing 04-indexes-constraints database operations...\n");

  // 1. Insert Category (Testing Defaults & Unique constraints)
  console.log("--- 1. Testing Default & Unique Constraints on Categories ---");
  const categorySlug =
    faker.helpers.slugify(faker.commerce.department().toLowerCase()) +
    "-" +
    Date.now();
  const [createdCategory] = await db
    .insert(categories)
    .values({
      name: faker.commerce.department(),
      slug: categorySlug,
    })
    .returning();

  console.log("Created category (default status='active'):", createdCategory);

  if (!createdCategory) {
    throw new Error("Failed to create category");
  }

  // 2. Insert Product (Testing Foreign Key, Check, & Unique constraints)
  console.log(
    "\n--- 2. Testing Foreign Key & Check Constraints on Products ---",
  );
  const sku = `SKU-${faker.string.alphanumeric(8).toUpperCase()}`;
  const [createdProduct] = await db
    .insert(products)
    .values({
      title: faker.commerce.productName(),
      sku,
      price: parseInt(faker.commerce.price({ min: 100, max: 9999 })), // Price in cents
      stockQuantity: 50,
      categoryId: createdCategory.id,
    })
    .returning();

  console.log("Created product with FK categoryId:", createdProduct);

  if (!createdProduct) {
    throw new Error("Failed to create product");
  }

  // 3. Insert Product Tags (Testing Composite Primary Key)
  console.log("\n--- 3. Testing Composite Primary Key on Product Tags ---");
  const tagsData = ["electronics", "featured", "sale"].map((tag) => ({
    productId: createdProduct.id,
    tag,
  }));

  const insertedTags = await db
    .insert(productTags)
    .values(tagsData)
    .returning();

  console.log("Created composite PK tags:", insertedTags);

  // 4. Query using Indexes
  console.log("\n--- 4. Querying Product Tags & Category Products ---");
  const productWithTags = await db
    .select({
      productTitle: products.title,
      productSku: products.sku,
      tag: productTags.tag,
    })
    .from(products)
    .innerJoin(productTags, eq(products.id, productTags.productId))
    .where(eq(products.id, createdProduct.id));

  console.log("Indexed query result:", productWithTags);
}

await main().catch(console.error);
