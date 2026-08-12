export const TAG_CATEGORIES = [
	'threat_actor',
	'malware',
	'cve',
	'ttp',
	'sector',
	'region',
	'other'
] as const;

export type TagCategory = (typeof TAG_CATEGORIES)[number];

/** Where a tag came from: rule-based extraction or hand-curated. */
export type TagSource = 'auto' | 'manual';

/** A single tag matched on an article, ready to be persisted. */
export type ExtractedTag = {
	name: string;
	category: TagCategory;
	/** 1 for exact rule-based matches; lower once fuzzy/LLM matching lands. */
	confidence: number;
};
