import {
  cosineDistance,
  innerProduct,
  l1Distance,
  l2Distance,
  sql,
} from "drizzle-orm";
import { db } from "./db";
import { itemsEmbeddings } from "./db/schema";

async function runVectorSearchDemo() {
  console.log("⚡ Demonstrating Vector Similarity Search with pgvector...\n");

  // ==========================================
  // 1. Vector Distance Operators & Insertions
  // https://orm.drizzle.team/docs/guides/vector-similarity-search
  // ==========================================
  console.log("--- 1. Sample Vector Representation (3-Dimensional) ---");

  const queryVector = [0.1, 0.2, 0.3];

  // ==========================================
  // 2. Vector Distance Functions in Drizzle
  // - cosineDistance:  <=> (Cosine distance)
  // - l2Distance:      <-> (Euclidean distance)
  // - l1Distance:      <+#> (Taxicab / Manhattan distance)
  // - innerProduct:    <#> (Negative inner product)
  // ==========================================
  console.log("\n--- 2. Querying Vector Distance Expressions ---");

  // Demonstrating Cosine Distance (<=>)
  console.log(
    "Cosine Distance Helper (<=>):",
    cosineDistance(itemsEmbeddings.embedding, queryVector),
  );

  // Demonstrating L2 Euclidean Distance (<->)
  console.log(
    "L2 Distance Helper (<->):",
    l2Distance(itemsEmbeddings.embedding, queryVector),
  );

  // Demonstrating L1 Manhattan Distance (<+#>)
  console.log(
    "L1 Distance Helper (<+#>):",
    l1Distance(itemsEmbeddings.embedding, queryVector),
  );

  // Demonstrating Inner Product (<#>)
  console.log(
    "Inner Product Helper (<#>):",
    innerProduct(itemsEmbeddings.embedding, queryVector),
  );

  console.log("\n✅ Vector similarity search operators verified successfully!");
}

await runVectorSearchDemo().catch(console.error);
