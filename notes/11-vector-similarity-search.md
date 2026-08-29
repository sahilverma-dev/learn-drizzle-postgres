# 11. Vector Similarity Search with `pgvector` Extension

This guide covers configuring vector embeddings and performing similarity search using PostgreSQL's `pgvector` extension in Drizzle ORM.

---

## Direct Documentation Links

- [Vector Similarity Search with pgvector](https://orm.drizzle.team/docs/guides/vector-similarity-search)

---

## 1. Schema Definition (`vector` column)

In Drizzle ORM, vector columns are defined using `t.vector("name", { dimensions: N })`.

```ts
import { index, pgTable, text, vector } from "drizzle-orm/pg-core";

export const itemsEmbeddings = pgTable(
  "items_embeddings",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    content: text().notNull(),
    embedding: vector({ dimensions: 1536 }), // OpenAI ada-002 dimensions
  },
  (table) => [
    // HNSW index for high performance vector similarity search
    index("embedding_hnsw_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);
```

---

## 2. Vector Distance Helpers & Operators

Drizzle ORM exports native distance functions for vector calculations:

| Helper                     | Operator | Description             |
| :------------------------- | :------- | :---------------------- |
| `cosineDistance(col, vec)` | `<=>`    | Cosine Distance         |
| `l2Distance(col, vec)`     | `<->`    | L2 / Euclidean Distance |
| `l1Distance(col, vec)`     | `<+#>`   | L1 / Manhattan Distance |
| `innerProduct(col, vec)`   | `<#>`    | Negative Inner Product  |

---

## 3. Querying Similar Vectors

Order query results by nearest vector distance using `.orderBy(cosineDistance(...))`:

```ts
import { cosineDistance, desc, gt } from "drizzle-orm";
import { itemsEmbeddings } from "./db/schema";

const queryVector = [0.12, -0.45, 0.89, ...]; // Matching dimensions

// Top 5 nearest items by Cosine Similarity
const nearestItems = await db
  .select({
    id: itemsEmbeddings.id,
    content: itemsEmbeddings.content,
    distance: cosineDistance(itemsEmbeddings.embedding, queryVector),
  })
  .from(itemsEmbeddings)
  .orderBy(cosineDistance(itemsEmbeddings.embedding, queryVector))
  .limit(5);
```

---

## Key Takeaways

1. **Native `vector` Column**: Define vector dimensions directly in table schemas (`vector({ dimensions: 1536 })`).
2. **Indexing**: Use HNSW (`.using("hnsw", table.embedding.op("vector_cosine_ops"))`) or IVFFlat indexes for fast approximate nearest neighbor (ANN) retrieval.
3. **Distance Helpers**: `cosineDistance`, `l2Distance`, `l1Distance`, and `maxInnerProduct` abstract raw pgvector SQL operators into type-safe expressions.
