import { sources, articles } from '../db/schema';
import { fetchFeed } from './parser';
import { extractTags } from '../tagging/extract';
import { persistTags } from '../tagging/persist';
import { eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../db/schema';

export async function ingestSource(db: PostgresJsDatabase<typeof schema>, sourceId: number) {
	const [source] = await db.select().from(sources).where(eq(sources.id, sourceId));
	if (!source) throw new Error('Source not found');

	const items = await fetchFeed(source.feedUrl);

	// Feeds occasionally repeat an entry within a single response; collapsing
	// them here keeps the insert one row per url.
	const byUrl = new Map(items.map((item) => [item.url, item]));
	if (byUrl.size === 0) return [];

	// Extraction is pure, so it runs up front and the results are kept by url:
	// the insert only reports which rows are new, and tags are written for those.
	const extractions = new Map(
		[...byUrl.values()].map((item) => [item.url, extractTags(item.title, item.summary)])
	);

	const inserted = await db
		.insert(articles)
		.values(
			[...byUrl.values()].map((item) => ({
				sourceId: source.id,
				title: item.title,
				url: item.url,
				summary: item.summary,
				publishedAt: item.publishedAt
			}))
		)
		.onConflictDoNothing({ target: articles.url })
		.returning();

	// Only the rows that survived deduplication come back, so articles already
	// seen on a previous run keep the tags they were given then.
	await persistTags(
		db,
		inserted.map((article) => ({
			articleId: article.id,
			tags: extractions.get(article.url) ?? []
		}))
	);

	return inserted;
}
