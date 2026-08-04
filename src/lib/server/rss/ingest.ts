import { sources, articles } from '../db/schema';
import { fetchFeed } from './parser';
import { eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../db/schema';

export async function ingestSource(db: PostgresJsDatabase<typeof schema>, sourceId: number) {
  const [source] = await db.select().from(sources).where(eq(sources.id, sourceId));
  if (!source) throw new Error('Fuente no encontrada');

  const items = await fetchFeed(source.feedUrl);

  const result = await db
    .insert(articles)
    .values(
      items.map((item) => ({
        sourceId: source.id,
        title: item.title,
        url: item.url,
        summary: item.summary,
        publishedAt: item.publishedAt
      }))
    )
    .onConflictDoNothing({ target: articles.url })
    .returning();

  return result;
}