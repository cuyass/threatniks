import { pgTable, serial, integer, text, timestamp } from 'drizzle-orm/pg-core';

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  url: text('url').notNull(),
  source: text('source'),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow()
});