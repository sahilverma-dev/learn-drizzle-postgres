import { describe, expect, it } from "vitest";

import { db } from "../src/db";

describe("db", () => {
  it("is connected to a database", async () => {
    const result = await db.execute("SELECT 1 as one");
    expect(result.rows[0]).toEqual({ one: 1 });
  });
});
