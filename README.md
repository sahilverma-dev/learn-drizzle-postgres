# Learn Drizzle ORM (PostgreSQL)

A hands-on, topic-by-topic repository for learning and mastering **Drizzle ORM** with **PostgreSQL** in **Bun**.

---

## 📌 Prerequisites & Environment Setup

- [Bun runtime](https://bun.sh/) (`bun --version`)
- Docker / Docker Compose (for running PostgreSQL with `pgvector`)

> [!NOTE]
> **JS/TS Runtime & Package Managers**: I am using **Bun** in this project for execution and package management. However, you can use any Node.js/JavaScript runtime or package manager (`npm`, `pnpm`, `yarn`, `deno`) along with `tsx` or `ts-node` to run these examples (e.g. `npx tsx src/01-basic-drizzle.ts` or `npm install`).

---

## 🐳 Docker PostgreSQL Setup

This repository requires PostgreSQL with the `pgvector` extension enabled.

### 1. Run PostgreSQL using Docker

You can refer to the Docker reference setup here:
👉 **[sahilverma-dev/docker/postgres](https://github.com/sahilverma-dev/docker/tree/main/postgres)**

Quick start command:

```bash
docker run -d \
  --name postgres-vector \
  -e POSTGRES_USER=dev \
  -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=learn-drizzle \
  -p 5432:5432 \
  pgvector/pgvector:pg16
```

### 2. Environment Configuration (`.env`)

Create or update your `.env` file in the project root:

```env
DATABASE_URL=postgresql://dev:dev@localhost:5432/learn-drizzle
```

> [NOTE]
> **Host Configuration**: In my local environment setups, `jarvis` is used as the hostname for the machine running Docker (`postgresql://dev:dev@jarvis:5432/learn-drizzle`). If you are running Docker locally on your machine, replace `jarvis` with `localhost` or `127.0.0.1`.

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
bun install
```

### 2. Push Schema to Database

```bash
bun run db:push
```

### 3. Open Drizzle Studio (Optional UI)

```bash
bun run db:studio
```

---

## 📚 Topics & Code Modules

Each module comes with executable code in `src/` and detailed notes in `notes/`:

| #      | Topic                                               | Executable Source (`src/`)                                                   | Notes (`notes/`)                                                               |
| :----- | :-------------------------------------------------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| **01** | Basic Drizzle Setup & CRUD                          | [`01-basic-drizzle.ts`](src/01-basic-drizzle.ts)                             | [`01-basic-drizzle.md`](notes/01-basic-drizzle.md)                             |
| **02** | Table Relations (`one`, `many`)                     | [`02-relations.ts`](src/02-relations.ts)                                     | [`02-relations.md`](notes/02-relations.md)                                     |
| **03** | Data Access & Query Builders                        | [`03-access-data.ts`](src/03-access-data.ts)                                 | [`03-access-data.md`](notes/03-access-data.md)                                 |
| **04** | Indexes & Constraints                               | [`04-indexes-constraints.ts`](src/04-indexes-constraints.ts)                 | [`04-indexes-constraints.md`](notes/04-indexes-constraints.md)                 |
| **05** | Seeding Data (`drizzle-seed` & `@faker-js/faker`)   | [`05-seeding.ts`](src/05-seeding.ts)                                         | [`05-seeding.md`](notes/05-seeding.md)                                         |
| **06** | Schema Validation (`drizzle-zod`)                   | [`06-validations.ts`](src/06-validations.ts)                                 | [`06-validations.md`](notes/06-validations.md)                                 |
| **07** | ESLint Plugin for Drizzle (`eslint-plugin-drizzle`) | [`07-eslint-plugin.ts`](src/07-eslint-plugin.ts)                             | [`07-eslint-plugin.md`](notes/07-eslint-plugin.md)                             |
| **08** | Atomic Increment & Decrement                        | [`08-atomic-increment-decrement.ts`](src/08-atomic-increment-decrement.ts)   | [`08-atomic-increment-decrement.md`](notes/08-atomic-increment-decrement.md)   |
| **09** | Miscellaneous Guides & Expressions                  | [`09-miscellaneous-guides.ts`](src/09-miscellaneous-guides.ts)               | [`09-miscellaneous-guides.md`](notes/09-miscellaneous-guides.md)               |
| **10** | Pagination (Limit/Offset & Cursor-based)            | [`10-pagination.ts`](src/10-pagination.ts)                                   | [`10-pagination.md`](notes/10-pagination.md)                                   |
| **11** | Vector Similarity Search (`pgvector`)               | [`11-vector-similarity-search.ts`](src/11-vector-similarity-search.ts)       | [`11-vector-similarity-search.md`](notes/11-vector-similarity-search.md)       |
| **12** | PostgreSQL Full-Text Search (`tsvector`/`tsquery`)  | [`12-postgresql-full-text-search.ts`](src/12-postgresql-full-text-search.ts) | [`12-postgresql-full-text-search.md`](notes/12-postgresql-full-text-search.md) |

---

## 🏃 Executing Examples

Run any module directly using Bun:

```bash
bun src/01-basic-drizzle.ts
bun src/10-pagination.ts
bun src/11-vector-similarity-search.ts
bun src/12-postgresql-full-text-search.ts
```

### Running Tests

```bash
bun run test
```

---

## 🛠️ Project Tech Stack

- **Runtime**: [Bun](https://bun.sh)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team)
- **Database**: PostgreSQL with `pgvector`
- **Validation**: [Zod](https://zod.dev) & [Drizzle-Zod](https://orm.drizzle.team/docs/zod)
- **Testing**: Vitest
