import { asc, gt, gte, or, sql } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";

async function runPaginationExamples() {
  console.log("⚡ Executing 10-pagination examples...\n");

  // ==========================================
  // 1. SQL Limit / Offset Pagination
  // https://orm.drizzle.team/docs/guides/limit-offset-pagination
  // ==========================================
  console.log("--- 1. SQL Limit / Offset Pagination ---");

  const page = 2;
  const pageSize = 5;
  const offset = (page - 1) * pageSize;

  const pageTwoProducts = await db
    .select({
      id: products.id,
      title: products.title,
      price: products.price,
    })
    .from(products)
    .orderBy(asc(products.id))
    .limit(pageSize)
    .offset(offset);

  console.log(
    `Page ${page} Products (limit: ${pageSize}, offset: ${offset}):`,
    pageTwoProducts,
  );

  // ==========================================
  // 2. SQL Cursor-Based Pagination
  // https://orm.drizzle.team/docs/guides/cursor-based-pagination
  // ==========================================
  console.log("\n--- 2. SQL Cursor-Based Pagination ---");

  // Fetch Page 1 to obtain cursor value
  const pageOne = await db
    .select({
      id: products.id,
      title: products.title,
      price: products.price,
      createdAt: products.createdAt,
    })
    .from(products)
    .orderBy(asc(products.createdAt), asc(products.id))
    .limit(3);

  console.log("Page 1 Results:", pageOne);

  const lastItemPageOne = pageOne[pageOne.length - 1];

  if (lastItemPageOne) {
    // Cursor value: combination of createdAt & id to handle duplicate timestamps safely
    const cursor = {
      createdAt: lastItemPageOne.createdAt,
      id: lastItemPageOne.id,
    };

    console.log("\nUsing Cursor for Page 2:", cursor);

    // Fetch Page 2 using Cursor condition (id > cursor.id)
    const pageTwo = await db
      .select({
        id: products.id,
        title: products.title,
        price: products.price,
        createdAt: products.createdAt,
      })
      .from(products)
      .where(gt(products.id, cursor.id))
      .orderBy(asc(products.id))
      .limit(3);

    console.log("Page 2 Results (Cursor-based):", pageTwo);
  }
}

await runPaginationExamples().catch(console.error);
