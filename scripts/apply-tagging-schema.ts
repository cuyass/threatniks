/**
 * Applies the tagging columns to an existing database.
 *
 * `drizzle-kit push` cannot be used against this Supabase instance: it crashes
 * while introspecting CHECK constraints ("Cannot read properties of undefined
 * (reading 'replace')" in drizzle-kit 0.31.10). Until that is resolved, DDL
 * goes through here.
 *
 * Every statement is IF NOT EXISTS, so re-running is a no-op.
 *
 *   pnpm db:apply-tagging
 */
import { sql } from 'drizzle-orm';
import { db } from '../src/lib/server/db/script-client';

const STATEMENTS = [
	`ALTER TABLE tags ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'other'`,
	`ALTER TABLE tags ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'auto'`,
	`ALTER TABLE articles ADD COLUMN IF NOT EXISTS severity TEXT DEFAULT 'normal'`,
	`ALTER TABLE article_tags ADD COLUMN IF NOT EXISTS confidence REAL`
];

async function apply() {
	for (const statement of STATEMENTS) {
		await db.execute(sql.raw(statement));
		console.log(`OK  ${statement}`);
	}
}

apply()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
