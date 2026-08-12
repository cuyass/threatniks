import { sql } from 'drizzle-orm';
import { articleTags, tags } from '../db/schema';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../db/schema';
import type { ExtractedTag } from './types';

export type ArticleTagging = {
	articleId: number;
	tags: ExtractedTag[];
};

/**
 * Writes a batch of extracted tags: tag rows are created on first sighting and
 * then linked to their articles. Both steps are one statement each, so a full
 * feed costs two round trips regardless of how many tags matched.
 *
 * Returns the number of article/tag links written.
 */
export async function persistTags(
	db: PostgresJsDatabase<typeof schema>,
	taggings: ArticleTagging[]
) {
	const unique = new Map<string, ExtractedTag>();
	for (const tagging of taggings) {
		for (const tag of tagging.tags) unique.set(tag.name, tag);
	}

	if (unique.size === 0) return 0;

	// Sorted so that concurrent feeds take row locks in the same order. Every
	// feed tends to match the same handful of common tags, and two multi-row
	// upserts that touch them in different orders can deadlock each other.
	const ordered = [...unique.values()].sort((a, b) => (a.name < b.name ? -1 : 1));

	const rows = await db
		.insert(tags)
		.values(
			ordered.map((tag) => ({
				name: tag.name,
				category: tag.category,
				source: 'auto' as const
			}))
		)
		// A no-op update rather than DO NOTHING: conflicting rows are skipped by DO
		// NOTHING and would not come back from returning(), and we need every id.
		// Only `name` is written, so the category and source of tags that were
		// curated by hand survive untouched.
		.onConflictDoUpdate({ target: tags.name, set: { name: sql`excluded.name` } })
		.returning({ id: tags.id, name: tags.name });

	const idByName = new Map(rows.map((row) => [row.name, row.id]));

	const links = taggings.flatMap(({ articleId, tags: extracted }) =>
		extracted.map((tag) => ({
			articleId,
			tagId: idByName.get(tag.name)!,
			confidence: tag.confidence
		}))
	);

	if (links.length === 0) return 0;

	await db.insert(articleTags).values(links).onConflictDoNothing();

	return links.length;
}
