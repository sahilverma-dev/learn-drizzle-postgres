import { drizzle } from "drizzle-orm/node-postgres";
import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";
// References
// - https://orm.drizzle.team/docs/relations-v1-v2
// - https://orm.drizzle.team/docs/relations-schema-declaration

const relations = defineRelations(schema, (r) => ({
  users: {
    invitedBy: r.one.users({
      from: r.users.invitee,
      to: r.users.id,
    }),

    invitedUsers: r.many.users({
      from: r.users.id,
      to: r.users.invitee,
    }),

    posts: r.many.posts(),
    comments: r.many.comments(),
  },

  posts: {
    owner: r.one.users({
      from: r.posts.ownerId,
      to: r.users.id,
    }),

    comments: r.many.comments(),
  },

  comments: {
    post: r.one.posts({
      from: r.comments.postId,
      to: r.posts.id,
    }),

    owner: r.one.users({
      from: r.comments.ownerId,
      to: r.users.id,
    }),
  },
}));

export const db = drizzle(process.env.DATABASE_URL!, {
  relations,
});
