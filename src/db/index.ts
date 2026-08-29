import { drizzle } from "drizzle-orm/node-postgres";
import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";
// References
// - https://orm.drizzle.team/docs/relations-v1-v2
// - https://orm.drizzle.team/docs/relations-schema-declaration

const relations = defineRelations(schema, (r) => ({
  users: {
    // 1-to-1 / Self-referencing (Invited by)
    invitedBy: r.one.users({
      from: r.users.invitee,
      to: r.users.id,
    }),

    // 1-to-many (Invited users)
    invitedUsers: r.many.users({
      from: r.users.id,
      to: r.users.invitee,
    }),

    // 1-to-many: Users -> Posts & Comments
    posts: r.many.posts(),
    comments: r.many.comments(),
  },

  posts: {
    // Many-to-1: Post belongs to an Owner (User)
    owner: r.one.users({
      from: r.posts.ownerId,
      to: r.users.id,
    }),

    // 1-to-many: Post has many Comments
    comments: r.many.comments(),
  },

  comments: {
    // Many-to-1: Comment belongs to Post
    post: r.one.posts({
      from: r.comments.postId,
      to: r.posts.id,
    }),

    // Many-to-1: Comment belongs to User
    owner: r.one.users({
      from: r.comments.ownerId,
      to: r.users.id,
    }),
  },

  categories: {
    // 1-to-many: Category has many Products
    products: r.many.products(),
  },

  products: {
    // Many-to-1: Product belongs to a Category
    category: r.one.categories({
      from: r.products.categoryId,
      to: r.categories.id,
    }),

    // 1-to-many: Product has many Product Tags (Junction / Many-to-many relation part)
    productTags: r.many.productTags(),
  },

  productTags: {
    // Many-to-1: ProductTag belongs to a Product
    product: r.one.products({
      from: r.productTags.productId,
      to: r.products.id,
    }),
  },
}));

export const db = drizzle(process.env.DATABASE_URL!, {
  relations,
});
