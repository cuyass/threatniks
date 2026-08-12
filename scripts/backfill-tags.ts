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

const BATCH_SIZE = 200;

async function backfill() {
	const stored = await db
		.select({ id: articles.id, title: articles.title, summary: articles.summary })
		.from(articles);

	console.log(`Scanning ${stored.length} articles...`);

	let links = 0;

	for (let offset = 0; offset < stored.length; offset += BATCH_SIZE) {
		const batch = stored.slice(offset, offset + BATCH_SIZE);

		const taggings = batch.map((article) => ({
			articleId: article.id,
			tags: extractTags(article.title, article.summary)
		}));

		links += await persistTags(db, taggings);
	}

	console.log(`Done. ${links} article/tag links written.`);
}

backfill()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
