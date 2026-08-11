/**
 * Re-runs tag extraction over articles already stored in the database.
 *
 * Ingestion only tags articles as they arrive, so everything collected before
 * the tagging system existed has no tags and sits at the default severity. This
 * is also how to apply dictionary changes retroactively: extraction is
 * idempotent, so the script is safe to run as often as the dictionary grows.
 *
 *   pnpm tags:backfill
 */
import { db } from '../src/lib/server/db/script-client';
import { articles } from '../src/lib/server/db/schema';
import { extractTags } from '../src/lib/server/tagging/extract';
import { persistTags } from '../src/lib/server/tagging/persist';
import { SEVERITIES, type Severity } from '../src/lib/server/tagging/types';
import { inArray } from 'drizzle-orm';

const BATCH_SIZE = 200;

async function backfill() {
	const stored = await db
		.select({ id: articles.id, title: articles.title, summary: articles.summary })
		.from(articles);

	console.log(`Scanning ${stored.length} articles...`);

	let links = 0;
	const idsBySeverity = new Map<Severity, number[]>(SEVERITIES.map((s) => [s, []]));

	for (let offset = 0; offset < stored.length; offset += BATCH_SIZE) {
		const batch = stored.slice(offset, offset + BATCH_SIZE);

		const taggings = batch.map((article) => {
			const { tags, severity } = extractTags(article.title, article.summary);
			idsBySeverity.get(severity)!.push(article.id);
			return { articleId: article.id, tags };
		});

		links += await persistTags(db, taggings);
	}

	for (const [severity, ids] of idsBySeverity) {
		if (ids.length === 0) continue;
		await db.update(articles).set({ severity }).where(inArray(articles.id, ids));
		console.log(`  ${severity}: ${ids.length}`);
	}

	console.log(`Done. ${links} article/tag links written.`);
}

backfill()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
