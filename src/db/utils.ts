// Reference: https://orm.drizzle.team/docs/sql-schema-declaration#advanced

import { integer, timestamp } from "drizzle-orm/pg-core";

export const id = integer().primaryKey().generatedAlwaysAsIdentity();

export const timestamps = {
  updatedAt: timestamp(),
  createdAt: timestamp().defaultNow().notNull(),
  deletedAt: timestamp(),
};

export const generateUniqueString = (length: number = 12): string => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let uniqueString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    uniqueString += characters[randomIndex];
  }

  return uniqueString;
};
