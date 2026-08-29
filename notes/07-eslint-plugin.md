# 07. ESLint Drizzle Plugin (`eslint-plugin-drizzle`)

This guide covers setup and configuration for `eslint-plugin-drizzle` to enforce database safety rules at build time.

---

## Direct Documentation Links

- [ESLint Drizzle Plugin Overview](https://orm.drizzle.team/docs/eslint-plugin)
- [enforce-delete-with-where](https://orm.drizzle.team/docs/eslint-plugin#enforce-delete-with-where)
- [enforce-update-with-where](https://orm.drizzle.team/docs/eslint-plugin#enforce-update-with-where)

---

## 1. Installation

Install `eslint` and `eslint-plugin-drizzle`:

```bash
bun add -D eslint eslint-plugin-drizzle @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

---

## 2. Configuration (`eslint.config.js`)

In modern Flat Config (`eslint.config.js`), register `eslint-plugin-drizzle` and its rules:

```js
import drizzlePlugin from "eslint-plugin-drizzle";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      drizzle: drizzlePlugin,
    },
    rules: {
      "drizzle/enforce-delete-with-where": [
        "error",
        {
          drizzleObjectName: ["db"],
        },
      ],
      "drizzle/enforce-update-with-where": [
        "error",
        {
          drizzleObjectName: ["db"],
        },
      ],
    },
  },
];
```

---

## 3. Rules Breakdown

### `drizzle/enforce-delete-with-where`

Prevents accidental full-table deletion by requiring `.where()` on every `.delete()` call.

```ts
// ❌ TRIPPED BY ESLINT
await db.delete(users);

// ✅ PASSED BY ESLINT
await db.delete(users).where(eq(users.id, 1));
```

### `drizzle/enforce-update-with-where`

Prevents accidental full-table data updates by requiring `.where()` on every `.update()` call.

```ts
// ❌ TRIPPED BY ESLINT
await db.update(users).set({ role: "guest" });

// ✅ PASSED BY ESLINT
await db.update(users).set({ role: "guest" }).where(eq(users.id, 1));
```

---

## Key Takeaways

1. **Safety at Lint Time**: `eslint-plugin-drizzle` catches dangerous query statements before code hits production.
2. **drizzleObjectName**: Configure custom Drizzle client variable names (`["db", "drizzle"]`) in rule settings.
