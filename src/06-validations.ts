import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { categories, products, users } from "./db/schema";

async function runValidationExamples() {
  console.log("⚡ Executing 06-validations examples with drizzle-zod...\n");

  // ==========================================
  // 1. Select Schema
  // https://orm.drizzle.team/docs/zod#select-schema
  // ==========================================
  console.log("--- 1. Select Schema Validation ---");
  const userSelectSchema = createSelectSchema(users);

  const mockDbUser = {
    id: 1,
    firstName: "Sahil",
    lastName: "Verma",
    email: "sahil@example.com",
    invitee: null,
    role: "admin",
    createdAt: new Date(),
    updatedAt: null,
    deletedAt: null,
  };

  const parsedSelectUser = userSelectSchema.parse(mockDbUser);
  console.log("Valid Select User:", parsedSelectUser);

  // ==========================================
  // 2. Insert Schema & Factory Functions
  // https://orm.drizzle.team/docs/zod#insert-schema
  // https://orm.drizzle.team/docs/zod#factory-functions
  // ==========================================
  console.log("\n--- 2. Insert Schema & Custom Refinements ---");

  // Custom Insert Schema with Zod Refinements / Overrides
  // https://orm.drizzle.team/docs/zod#refinements
  const userInsertSchema = createInsertSchema(users, {
    email: () => z.string().email("Must be a valid email address"),
    firstName: () => z.string().min(2, "First name must be at least 2 chars"),
  });

  const validInsertInput = {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@domain.com",
    role: "user" as const,
  };

  const parsedInsertUser = userInsertSchema.parse(validInsertInput);
  console.log("Valid Insert Payload:", parsedInsertUser);

  // Demonstrate Validation Error handling
  const invalidResult = userInsertSchema.safeParse({
    firstName: "J",
    email: "invalid-email-format",
  });

  if (!invalidResult.success) {
    console.log(
      "Caught Validation Errors (Expected):",
      invalidResult.error.format(),
    );
  }

  // ==========================================
  // 3. Update Schema
  // https://orm.drizzle.team/docs/zod#update-schema
  // ==========================================
  console.log("\n--- 3. Update Schema Validation ---");
  const productUpdateSchema = createUpdateSchema(products, {
    price: () => z.number().positive("Price must be positive"),
    stockQuantity: () => z.number().nonnegative("Stock cannot be negative"),
  });

  const partialUpdate = {
    price: 1999,
    stockQuantity: 25,
  };

  const parsedUpdate = productUpdateSchema.parse(partialUpdate);
  console.log("Valid Partial Update Payload:", parsedUpdate);

  // ==========================================
  // 4. Data Type Reference & Schema Refinement Example
  // https://orm.drizzle.team/docs/zod#data-type-reference
  // ==========================================
  console.log("\n--- 4. Category Schema with Refinements ---");
  const categoryInsertSchema = createInsertSchema(categories).extend({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),
  });

  const categoryResult = categoryInsertSchema.parse({
    name: "Gadgets",
    slug: "tech-gadgets",
    status: "active",
  });

  console.log("Valid Category Insert:", categoryResult);
}

await runValidationExamples().catch(console.error);
