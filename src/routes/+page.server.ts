import { db } from '$lib/server/db';
import { articles, articleTags, sources, tags } from '$lib/server/db/schema';
import { TAG_CATEGORIES, type TagCategory } from '$lib/server/tagging/types';
import { desc, eq, inArray } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const CATEGORY_ORDER = new Map(TAG_CATEGORIES.map((category, index) => [category, index]));

export const load: PageServerLoad = async () => {
	const results = await db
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
		.orderBy(desc(articles.publishedAt))
		.limit(50);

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

	return {
		articles: results.map((article) => ({
			...article,
			tags: byArticle.get(article.id) ?? []
		}))
	};
};
