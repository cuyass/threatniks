/**
 * Filter state for the feed, shared between the server load and the filter bar.
 *
 * The whole state lives in the query string rather than in component state:
 * a filtered view is then linkable, survives a reload, and works before
 * hydration — every control in the bar is a plain <a>.
 */

export const TIME_RANGES = ['all', 'day', 'week', 'month'] as const;

export type TimeRange = (typeof TIME_RANGES)[number];

/** Rolling windows, not calendar ones: the feed is read as "what landed since
 *  I last looked", so a Monday morning "week" has to reach back into the
 *  previous week rather than start empty. */
const RANGE_DAYS: Record<Exclude<TimeRange, 'all'>, number> = {
	day: 1,
	week: 7,
	month: 30
};

export const TIME_RANGE_LABELS: Record<TimeRange, string> = {
	all: 'ALL TIME',
	day: '24H',
	week: '7 DAYS',
	month: '30 DAYS'
};

/** Query-string keys. `tag` and `source` repeat, one entry per selection. */
export const PARAM = {
	range: 'range',
	tag: 'tag',
	source: 'source'
} as const;

export type Filters = {
	range: TimeRange;
	tags: string[];
	sources: number[];
};

export function parseTimeRange(value: string | null): TimeRange {
	return TIME_RANGES.includes(value as TimeRange) ? (value as TimeRange) : 'all';
}

/** Lower bound of the window, or null when unfiltered. */
export function rangeStart(range: TimeRange, now: Date = new Date()): Date | null {
	if (range === 'all') return null;
	return new Date(now.getTime() - RANGE_DAYS[range] * 24 * 60 * 60 * 1000);
}

/** Anything unparseable is dropped rather than rejected: a hand-edited URL
 *  should degrade to a broader view, never to an error page. */
export function parseFilters(params: URLSearchParams): Filters {
	return {
		range: parseTimeRange(params.get(PARAM.range)),
		tags: [...new Set(params.getAll(PARAM.tag).filter(Boolean))],
		sources: [
			...new Set(
				params
					.getAll(PARAM.source)
					.map((value) => Number(value))
					.filter((id) => Number.isInteger(id) && id > 0)
			)
		]
	};
}

export function hasActiveFilters(filters: Filters): boolean {
	return filters.range !== 'all' || filters.tags.length > 0 || filters.sources.length > 0;
}

function serialize(params: URLSearchParams): string {
	params.sort();
	const query = params.toString();
	return query ? `?${query}` : '';
}

/** Query string with a single-valued facet set to `value` (or cleared when it
 *  is the default), leaving the other facets untouched. */
export function withParam(params: URLSearchParams, key: string, value: string | null): string {
	const next = new URLSearchParams(params);
	if (value === null) next.delete(key);
	else next.set(key, value);
	return serialize(next);
}

/** Query string with `value` added to or removed from a repeatable facet. */
export function toggleParam(params: URLSearchParams, key: string, value: string): string {
	const next = new URLSearchParams(params);
	const current = next.getAll(key);
	next.delete(key);
	for (const entry of current) {
		if (entry !== value) next.append(key, entry);
	}
	if (!current.includes(value)) next.append(key, value);
	return serialize(next);
}
