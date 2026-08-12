/**
 * Runs the ingestion the daily cron would run, from here instead of Vercel.
 *
 * Two things this is for: filling a source that was registered after the day's
 * cron already fired, and exercising a change to the ingestion path against the
 * real feeds without waiting for a deploy. There is no platform time limit on
 * a local run, which matters for the first pull of a new source — that one
 * carries the feed's whole backlog rather than a day of it.
 *
 * Deduplication is by url, so re-running collects only what is new.
 *
 *   pnpm ingest:now
 */
import { db } from '../src/lib/server/db/script-client';
import { sources } from '../src/lib/server/db/schema';
import { ingestSource } from '../src/lib/server/rss/ingest';

async function ingest() {
	const allSources = await db.select().from(sources);
	console.log(`Ingesting ${allSources.length} sources...`);

	// Concurrent, like the route: this is also how the concurrent path gets
	// tried against real feeds before it runs unattended in production.
	const results = await Promise.all(
		allSources.map(async (source) => {
			try {
				const inserted = await ingestSource(db, source.id);
				return `  ${source.name}: ${inserted.length} new`;
			} catch (err) {
				return `  ${source.name}: FAILED — ${(err as Error).message}`;
			}
		})
	);

	for (const line of results) console.log(line);
}

ingest()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
