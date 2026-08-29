# 12. PostgreSQL Full-Text Search Guide

This guide covers implementing PostgreSQL Full-Text Search in Drizzle ORM using `tsvector`, `tsquery`, indexing, and relevance ranking.

---

## Direct Documentation Links

- [PostgreSQL Full-Text Search Guide](https://orm.drizzle.team/docs/guides/postgresql-full-text-search)

---

## 1. Schema & Index Setup

Full-text search relies on `tsvector` columns and `GIN` indexes for optimal query speed.

### Generated `tsvector` Column with GIN Index

```ts
import { gte, sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";

export const documents = t.pgTable(
  "documents",
  {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    title: t.varchar({ length: 255 }).notNull(),
    body: t.text().notNull(),

    // Store pre-computed tsvector column
    searchVector: t
      .customType<{ data: string }>({
        dataType() {
          return "tsvector";
        },
      })("search_vector")
      .generatedAlwaysAs(sql`to_tsvector('english', title || ' ' || body)`),
  },
  (table) => [
    // Fast GIN index for search performance
    t.index("search_vector_idx").using("gin", table.searchVector),
  ],
);
```

---

## 2. Key PostgreSQL Search Query Functions

| Helper / Function                     | Description                                                     | Example SQL / Usage                                       |
| :------------------------------------ | :-------------------------------------------------------------- | :-------------------------------------------------------- |
| `to_tsvector(config, text)`           | Converts text into tokens for indexing/searching                | `to_tsvector('english', title)`                           |
| `to_tsquery(config, query)`           | Parses boolean search expression (`&`, `\|`, `!`)               | `to_tsquery('english', 'drizzle & postgres')`             |
| `plainto_tsquery(config, query)`      | Converts plain text (ignores operators) to query                | `plainto_tsquery('english', 'drizzle postgres')`          |
| `phraseto_tsquery(config, query)`     | Search for exact keyphrase sequence                             | `phraseto_tsquery('english', 'drizzle orm')`              |
| `websearch_to_tsquery(config, query)` | Supports web search syntax (`"exact phrase"`, `OR`, `-exclude`) | `websearch_to_tsquery('english', '"drizzle ORM" -mysql')` |
| `@@`                                  | Match operator between `tsvector` and `tsquery`                 | `vector @@ query`                                         |
| `ts_rank(vector, query)`              | Ranks matching rows by relevance                                | `ts_rank(searchVector, query)`                            |

---

## 3. Querying & Ranking Results in Drizzle

```ts
import { sql } from "drizzle-orm";
import { db } from "./db";
import { documents } from "./db/schema";

const searchQuery = "bun | postgresql";

const searchResults = await db
  .select({
    id: documents.id,
    title: documents.title,
    rank: sql<number>`ts_rank(${documents.searchVector}, to_tsquery('english', ${searchQuery}))`.as(
      "rank",
    ),
  })
  .from(documents)
  .where(
    sql`${documents.searchVector} @@ to_tsquery('english', ${searchQuery})`,
  )
  .orderBy((t) => sql`${t.rank} DESC`);
```

---

## Key Takeaways

1. **Pre-computed `tsvector`**: Using a generated `tsvector` column improves query latency compared to running `to_tsvector()` dynamically on every search query.
2. **GIN Indexing**: Always add a `GIN` index (`.using("gin", table.searchVector)`) to full-text search columns.
3. **Web Search Friendly**: Use `websearch_to_tsquery` to safely process user-entered search bar queries with quotes, logic operators, and exclusions.
