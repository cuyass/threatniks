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

export const SEVERITIES = ['normal', 'important', 'urgent'] as const;

export type Severity = (typeof SEVERITIES)[number];

/** Higher wins when several signals fire on the same article. */
const SEVERITY_RANK: Record<Severity, number> = {
	normal: 0,
	important: 1,
	urgent: 2
};

export function highestSeverity(severities: Severity[]): Severity {
	return severities.reduce<Severity>(
		(highest, current) => (SEVERITY_RANK[current] > SEVERITY_RANK[highest] ? current : highest),
		'normal'
	);
}

/** A single tag matched on an article, ready to be persisted. */
export type ExtractedTag = {
	name: string;
	category: TagCategory;
	/** 1 for exact rule-based matches; lower once fuzzy/LLM matching lands. */
	confidence: number;
};

export type ExtractionResult = {
	tags: ExtractedTag[];
	severity: Severity;
};
