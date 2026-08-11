import { DICTIONARY, type DictionaryEntry } from './dictionary';
import {
	TAG_CATEGORIES,
	highestSeverity,
	type ExtractedTag,
	type ExtractionResult,
	type Severity
} from './types';

/** Rule-based matches are exact, so they always carry full confidence. */
const EXACT_CONFIDENCE = 1;

const CVE_PATTERN = /CVE-\d{4}-\d{4,7}/gi;

const CVSS_MENTION = /CVSS/gi;
const CVSS_SCORE = /\d{1,2}(?:\.\d)?/g;
/** How far after a "CVSS" mention we look for the score it refers to. */
const CVSS_WINDOW = 48;

const CVSS_URGENT_THRESHOLD = 9;
const CVSS_IMPORTANT_THRESHOLD = 7;

/**
 * Builds a case-insensitive matcher for a literal phrase.
 *
 * Word boundaries are only applied on sides that end in a word character, so
 * entries like `Lapsus$` or `U.S.` still match instead of being silently
 * dropped. An optional trailing `s` covers the plurals CTI headlines are full
 * of ("hospitals", "botnets") without pulling in a stemmer.
 */
function toPattern(literal: string): RegExp {
	const escaped = literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const leading = /^\w/.test(literal) ? '\\b' : '';
	const trailing = /\w$/.test(literal) ? 's?\\b' : '';
	return new RegExp(`${leading}${escaped}${trailing}`, 'i');
}

type CompiledEntry = DictionaryEntry & { patterns: RegExp[] };

/** Compiled once at module load — ingestion runs this over every feed item. */
const COMPILED: CompiledEntry[] = DICTIONARY.map((entry) => ({
	...entry,
	patterns: [entry.name, ...(entry.aliases ?? [])].map(toPattern)
}));

const CATEGORY_ORDER = new Map(TAG_CATEGORIES.map((category, index) => [category, index]));

function compareTags(a: ExtractedTag, b: ExtractedTag) {
	const byCategory = CATEGORY_ORDER.get(a.category)! - CATEGORY_ORDER.get(b.category)!;
	return byCategory !== 0 ? byCategory : a.name.localeCompare(b.name);
}

/**
 * Severity implied by any CVSS score mentioned in the text.
 *
 * Headlines phrase this in too many ways to pin down with one regex
 * ("CVSS 9.8", "CVSS score of 7.5", "CVSS v3.1 base score: 10"), so we take the
 * highest plausible score in the window right after each mention. Anything above
 * 10 is discarded, which drops CVE years and other stray numbers; version
 * numbers like the 3.1 in "CVSS v3.1" survive but sit below both thresholds.
 */
function severityFromCvss(text: string): Severity {
	const signals: Severity[] = [];

	for (const mention of text.matchAll(CVSS_MENTION)) {
		const from = mention.index + mention[0].length;
		const window = text.slice(from, from + CVSS_WINDOW);

		const scores = [...window.matchAll(CVSS_SCORE)]
			.map((match) => Number.parseFloat(match[0]))
			.filter((score) => score <= 10);

		const score = Math.max(0, ...scores);
		if (score >= CVSS_URGENT_THRESHOLD) signals.push('urgent');
		else if (score >= CVSS_IMPORTANT_THRESHOLD) signals.push('important');
	}

	return highestSeverity(signals);
}

function extractCves(text: string): ExtractedTag[] {
	const seen = new Set<string>();

	for (const match of text.matchAll(CVE_PATTERN)) {
		seen.add(match[0].toUpperCase());
	}

	return [...seen].map((name) => ({
		name,
		category: 'cve' as const,
		confidence: EXACT_CONFIDENCE
	}));
}

/**
 * Extracts tags and a severity score from an article's title and summary.
 *
 * Pure and side-effect free: persistence lives in `persist.ts`, so this can be
 * reused by the ingestion pipeline and by the backfill script alike.
 */
export function extractTags(title: string, summary: string | null): ExtractionResult {
	const text = [title, summary ?? ''].join('\n');

	const tags: ExtractedTag[] = extractCves(text);
	const severitySignals: Severity[] = [severityFromCvss(text)];

	for (const entry of COMPILED) {
		if (!entry.patterns.some((pattern) => pattern.test(text))) continue;

		tags.push({
			name: entry.name,
			category: entry.category,
			confidence: EXACT_CONFIDENCE
		});

		if (entry.severity) severitySignals.push(entry.severity);
	}

	return {
		tags: tags.sort(compareTags),
		severity: highestSeverity(severitySignals)
	};
}
