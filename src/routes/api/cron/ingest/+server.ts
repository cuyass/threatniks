import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { sources } from '$lib/server/db/schema';
import { ingestSource } from '$lib/server/rss/ingest';
import { CRON_SECRET } from '$env/static/private';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request }) => {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return json({ error: 'No autorizado' }, { status: 401 });
  }

  const allSources = await db.select().from(sources);
  const results = [];

  for (const source of allSources) {
    try {
      const inserted = await ingestSource(db, source.id);
      results.push({ source: source.name, inserted: inserted.length });
    } catch (err) {
      results.push({ source: source.name, error: (err as Error).message });
    }
  }

  return json({ results });
};