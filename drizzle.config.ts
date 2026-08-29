import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./src/db/migrations",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  // this will log queries on the terminal on each run
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
