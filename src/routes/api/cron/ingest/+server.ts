import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { sources } from '$lib/server/db/schema';
import { ingestSource } from '$lib/server/rss/ingest';
import { CRON_SECRET } from '$env/static/private';
import type { RequestHandler } from './$types';

// Read by adapter-vercel. Ingestion waits on a dozen third-party feeds, so it
// needs more room than the platform default a request handler normally gets.
export const config = { maxDuration: 60 };

export const GET: RequestHandler = async ({ request }) => {
	const authHeader = request.headers.get('authorization');
	if (authHeader !== `Bearer ${CRON_SECRET}`) {
		return json({ error: 'No autorizado' }, { status: 401 });
	}

	const allSources = await db.select().from(sources);

	// Each source is a network round trip to somebody else's server, so running
	// them in sequence makes the whole run as slow as the sum of the feeds. Done
	// concurrently it costs roughly the slowest one instead. The catch stays
	// inside the map so a dead feed is still reported per source rather than
	// failing the run.
	const results = await Promise.all(
		allSources.map(async (source) => {
			try {
				const inserted = await ingestSource(db, source.id);
				return { source: source.name, inserted: inserted.length };
			} catch (err) {
				return { source: source.name, error: (err as Error).message };
			}
		})
	);

	return json({ results });
};
