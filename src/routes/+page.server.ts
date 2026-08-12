import { db } from '$lib/server/db';
import { articles, articleTags, sources, tags } from '$lib/server/db/schema';
import { parseFilters, rangeStart, type Filters } from '$lib/filters';
import { TAG_CATEGORIES, type TagCategory } from '$lib/server/tagging/types';
import { and, count, desc, eq, gte, inArray, type SQL } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const CATEGORY_ORDER = new Map(TAG_CATEGORIES.map((category, index) => [category, index]));

const ARTICLE_LIMIT = 50;

/** How many unselected tags the bar offers. Selected ones are always kept on
 *  top of this, so a filter can never become impossible to undo. */
const TAG_FACET_LIMIT = 24;

function every(...parts: (SQL | undefined)[]): SQL | undefined {
	const present = parts.filter((part): part is SQL => part !== undefined);
	return present.length ? and(...present) : undefined;
}

/**
 * One condition per facet, kept apart so the facet counts can be computed
 * against every filter *except* their own — otherwise selecting a tag would
 * drop every other tag to zero and the bar would become a dead end.
 */
function conditions(filters: Filters) {
	const start = rangeStart(filters.range);

	return {
		// Articles with no published_at fall out of any window. That is the
		// intended reading: an item with no date cannot be "from this week".
		range: start ? gte(articles.publishedAt, start) : undefined,
		source: filters.sources.length ? inArray(articles.sourceId, filters.sources) : undefined,
		// OR within the facet: several tags widen the result, they do not
		// narrow it. Across facets it stays AND.
		tag: filters.tags.length
			? inArray(
					articles.id,
					db
						.select({ id: articleTags.articleId })
						.from(articleTags)
						.innerJoin(tags, eq(articleTags.tagId, tags.id))
						.where(inArray(tags.name, filters.tags))
				)
			: undefined
	};
}

export const load: PageServerLoad = async ({ url }) => {
	const filters = parseFilters(url.searchParams);
	const where = conditions(filters);
	const matching = every(where.range, where.source, where.tag);

	const articleCount = count();

	const [results, [totals], sourceCounts, allSources, tagFacet] = await Promise.all([
		db
			.select({
				id: articles.id,
				title: articles.title,
				url: articles.url,
				summary: articles.summary,
				publishedAt: articles.publishedAt,
				severity: articles.severity,
				sourceName: sources.name
			})
			.from(articles)
			.innerJoin(sources, eq(articles.sourceId, sources.id))
			.where(matching)
			.orderBy(desc(articles.publishedAt))
			.limit(ARTICLE_LIMIT),

		db.select({ value: articleCount }).from(articles).where(matching),

		db
			.select({ sourceId: articles.sourceId, value: articleCount })
			.from(articles)
			.where(every(where.range, where.tag))
			.groupBy(articles.sourceId),

		// Listed in full, counts merged in below: a source that matches nothing
		// under the current filters still has to render so it can be deselected.
		db.select({ id: sources.id, name: sources.name }).from(sources).orderBy(sources.name),

		db
			.select({ name: tags.name, category: tags.category, value: articleCount })
			.from(articleTags)
			.innerJoin(tags, eq(articleTags.tagId, tags.id))
			.innerJoin(articles, eq(articleTags.articleId, articles.id))
			.where(every(where.range, where.source))
			.groupBy(tags.name, tags.category)
			.orderBy(desc(articleCount), tags.name)
	]);

	// Fetched separately rather than as a third join: joining tags in would
	// multiply the article rows and break the limit of 50.
	const ids = results.map((article) => article.id);
	const tagRows = ids.length
		? await db
				.select({
					articleId: articleTags.articleId,
					name: tags.name,
					category: tags.category
				})
				.from(articleTags)
				.innerJoin(tags, eq(articleTags.tagId, tags.id))
				.where(inArray(articleTags.articleId, ids))
		: [];

	const byArticle = new Map<number, { name: string; category: TagCategory }[]>();
	for (const { articleId, ...tag } of tagRows) {
		const existing = byArticle.get(articleId);
		if (existing) existing.push(tag);
		else byArticle.set(articleId, [tag]);
	}

	for (const grouped of byArticle.values()) {
		grouped.sort(
			(a, b) =>
				CATEGORY_ORDER.get(a.category)! - CATEGORY_ORDER.get(b.category)! ||
				a.name.localeCompare(b.name)
		);
	}

	const countBySource = new Map(sourceCounts.map(({ sourceId, value }) => [sourceId, value]));
	const selectedTags = new Set(filters.tags);
	const facetNames = new Set(tagFacet.map((tag) => tag.name));

	// A selected tag with no matches left under the other facets is absent from
	// the facet query, so it is re-added at zero: a chip that disappears while
	// it is still filtering leaves no way to switch it off.
	const missingSelected = filters.tags
		.filter((name) => !facetNames.has(name))
		.map((name) => ({ name, category: 'other' as TagCategory, value: 0 }));

	return {
		filters,
		total: totals?.value ?? 0,
		sources: allSources.map((source) => ({
			...source,
			count: countBySource.get(source.id) ?? 0
		})),
		tags: [
			...tagFacet.filter((tag) => selectedTags.has(tag.name)),
			...missingSelected,
			...tagFacet.filter((tag) => !selectedTags.has(tag.name)).slice(0, TAG_FACET_LIMIT)
		].map(({ name, category, value }) => ({ name, category, count: value })),
		articles: results.map((article) => ({
			...article,
			tags: byArticle.get(article.id) ?? []
		}))
	};
};
