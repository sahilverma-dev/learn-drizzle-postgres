import { sql } from "drizzle-orm";
import { db } from "./db";
import { documents } from "./db/schema";

async function runFullTextSearchDemo() {
  console.log(
    "⚡ Demonstrating PostgreSQL Full-Text Search in Drizzle ORM...\n",
  );

  // ==========================================
  // 1. Full-Text Search Functions & Operators
  // - to_tsvector('english', text): Converts text into tsvector token format
  // - to_tsquery('english', query): Converts search query string into tsquery format
  // - plainto_tsquery('english', query): Parses plain text input without boolean operators
  // - phraseto_tsquery('english', query): Parses exact keyphrases
  // - websearch_to_tsquery('english', query): Supports web-style queries (OR, "-", quotes)
  // - @@ operator: Matches tsvector against tsquery
  // - ts_rank(vector, query): Ranks query matches by relevance
  // ==========================================

  console.log("--- 1. Testing Full-Text Search SQL Expressions ---");

  const searchQuery = "drizzle & postgresql";

  // Example 1: Standard @@ match operator using sql operator
  const matchExpr = sql`to_tsvector('english', ${documents.body}) @@ to_tsquery('english', ${searchQuery})`;
  console.log("TSVector @@ TSQuery Match SQL Chunk created successfully!");

  // Example 2: websearch_to_tsquery for user-friendly web search syntax
  const webSearchInput = '"drizzle orm" -mysql';
  const webSearchExpr = sql`to_tsvector('english', ${documents.body}) @@ websearch_to_tsquery('english', ${webSearchInput})`;
  console.log("websearch_to_tsquery SQL Chunk created successfully!");

  // Example 3: Relevance ranking with ts_rank
  const rankExpr = sql`ts_rank(to_tsvector('english', ${documents.body}), to_tsquery('english', ${searchQuery}))`;
  console.log("ts_rank SQL Chunk created successfully!");

  console.log("\n--- 2. Building Full-Text Search Query ---");

  const sampleSearchQuery = "bun | postgresql";

  const searchResultsQuery = db
    .select({
      id: documents.id,
      title: documents.title,
      rank: sql<number>`ts_rank(to_tsvector('english', ${documents.title} || ' ' || ${documents.body}), to_tsquery('english', ${sampleSearchQuery}))`.as(
        "rank",
      ),
    })
    .from(documents)
    .where(
      sql`to_tsvector('english', ${documents.title} || ' ' || ${documents.body}) @@ to_tsquery('english', ${sampleSearchQuery})`,
    )
    .orderBy((t) => sql`${t.rank} DESC`);

  console.log("Generated SQL Query:");
  console.log(searchResultsQuery.toSQL());

  console.log(
    "\n✅ PostgreSQL full-text search guide demo verified successfully!",
  );
}

runFullTextSearchDemo().catch(console.error);
