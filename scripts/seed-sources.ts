/**
 * Registers the CTI feeds the reader ingests from.
 *
 * Sources live only in the database, so adding one used to mean an ad-hoc
 * INSERT. This keeps the list in the repo instead: it is idempotent (feed_url
 * is unique and conflicts are skipped), so it can be re-run every time a feed
 * is added below.
 *
 * Editing an existing row — renaming a source, or a feed that moved — is not
 * handled here on purpose: nothing should silently rewrite a source that is
 * already collecting articles.
 *
 *   pnpm sources:seed
 */
import { db } from '../src/lib/server/db/script-client';
import { sources } from '../src/lib/server/db/schema';

const FEEDS = [
	// Daily news. Broad coverage, high volume, shallow — the "what happened" layer.
	{
		name: 'BleepingComputer',
		feedUrl: 'https://www.bleepingcomputer.com/feed/',
		siteUrl: 'https://www.bleepingcomputer.com'
	},
	{
		name: 'The Record',
		feedUrl: 'https://therecord.media/feed',
		siteUrl: 'https://therecord.media'
	},

	// Vendor research. Low volume, deep, where named threat actors and malware
	// families actually get introduced — the tag dictionary feeds off these.
	{
		name: 'Cisco Talos',
		feedUrl: 'https://blog.talosintelligence.com/rss/',
		siteUrl: 'https://blog.talosintelligence.com'
	},
	{
		name: 'Securelist',
		feedUrl: 'https://securelist.com/feed/',
		siteUrl: 'https://securelist.com'
	},
	{
		name: 'Check Point Research',
		feedUrl: 'https://research.checkpoint.com/feed/',
		siteUrl: 'https://research.checkpoint.com'
	},
	{
		name: 'Malwarebytes Labs',
		feedUrl: 'https://www.malwarebytes.com/blog/feed/index.xml',
		siteUrl: 'https://www.malwarebytes.com/blog'
	},
	{
		name: 'The DFIR Report',
		feedUrl: 'https://thedfirreport.com/feed/',
		siteUrl: 'https://thedfirreport.com'
	},

	// Government advisories. Bursty and product-shaped rather than actor-shaped,
	// which is exactly what the dictionary is currently blind to.
	{
		name: 'CISA Advisories',
		feedUrl: 'https://www.cisa.gov/cybersecurity-advisories/all.xml',
		siteUrl: 'https://www.cisa.gov/news-events/cybersecurity-advisories'
	},
	{
		name: 'NCSC UK',
		feedUrl: 'https://www.ncsc.gov.uk/api/1/services/v1/all-rss-feed.xml',
		siteUrl: 'https://www.ncsc.gov.uk'
	}
];

async function seed() {
	const added = await db.insert(sources).values(FEEDS).onConflictDoNothing().returning();

	for (const source of added) console.log(`  + ${source.name}`);
	console.log(`Done. ${added.length} added, ${FEEDS.length - added.length} already registered.`);
}

seed()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
