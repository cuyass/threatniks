import {
	pgTable,
	serial,
	text,
	timestamp,
	boolean,
	integer,
	real,
	primaryKey
} from 'drizzle-orm/pg-core';
import type { Severity, TagCategory, TagSource } from '../tagging/types';

export const sources = pgTable('sources', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	feedUrl: text('feed_url').notNull().unique(),
	siteUrl: text('site_url'),
	active: boolean('active').default(true),
	createdAt: timestamp('created_at').defaultNow()
});

export const articles = pgTable('articles', {
	id: serial('id').primaryKey(),
	sourceId: integer('source_id')
		.references(() => sources.id)
		.notNull(),
	title: text('title').notNull(),
	url: text('url').notNull().unique(),
	summary: text('summary'),
	publishedAt: timestamp('published_at'),
	read: boolean('read').default(false),
	severity: text('severity').$type<Severity>().default('normal'),
	createdAt: timestamp('created_at').defaultNow()
});

export const tags = pgTable('tags', {
	id: serial('id').primaryKey(),
	name: text('name').notNull().unique(),
	category: text('category').$type<TagCategory>().notNull().default('other'),
	source: text('source').$type<TagSource>().notNull().default('auto')
});

export const articleTags = pgTable(
	'article_tags',
	{
		articleId: integer('article_id')
			.references(() => articles.id)
			.notNull(),
		tagId: integer('tag_id')
			.references(() => tags.id)
			.notNull(),
		confidence: real('confidence')
	},
	(table) => ({
		pk: primaryKey({ columns: [table.articleId, table.tagId] })
	})
);
