/**
 * Drops `articles.severity`, left behind when the severity feature was removed.
 *
 * The application no longer reads or writes the column — it is out of the
 * Drizzle schema, so this is not needed for anything to work. It is the last,
 * irreversible step: the stored severities go with it, and re-deriving them
 * would mean restoring the CVSS parsing that was deleted from `extract.ts`.
 *
 * Deliberately has no package.json alias. Run it explicitly, once, when you are
 * sure the feature is not coming back:
 *
 *   pnpm exec tsx scripts/drop-severity-column.ts
 */
import { sql } from 'drizzle-orm';
import { db } from '../src/lib/server/db/script-client';

async function drop() {
	const [remaining] = await db.execute<{ n: number }>(
		sql`SELECT count(*)::int AS n FROM articles WHERE severity IS NOT NULL AND severity <> 'normal'`
	);

	console.log(`${remaining?.n ?? 0} articles still carry a non-default severity.`);

	await db.execute(sql`ALTER TABLE articles DROP COLUMN IF EXISTS severity`);
	console.log('Dropped articles.severity.');
}

drop()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
