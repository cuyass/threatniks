import { describe, expect, it } from 'vitest';
import {
	PAGE_SIZE,
	PARAM,
	pageCount,
	parseFilters,
	rangeStart,
	toggleParam,
	withParam
} from './filters';

const NOW = new Date('2026-08-12T10:00:00.000Z');

describe('rangeStart', () => {
	it('returns null for the unfiltered range', () => {
		expect(rangeStart('all', NOW)).toBeNull();
	});

	it('rolls back from now rather than snapping to a calendar boundary', () => {
		expect(rangeStart('day', NOW)?.toISOString()).toBe('2026-08-11T10:00:00.000Z');
		expect(rangeStart('week', NOW)?.toISOString()).toBe('2026-08-05T10:00:00.000Z');
		expect(rangeStart('month', NOW)?.toISOString()).toBe('2026-07-13T10:00:00.000Z');
	});
});

describe('pageCount', () => {
	it('keeps one page when there is nothing to show', () => {
		expect(pageCount(0)).toBe(1);
	});

	it('opens a new page only once the previous one is full', () => {
		expect(pageCount(PAGE_SIZE)).toBe(1);
		expect(pageCount(PAGE_SIZE + 1)).toBe(2);
	});
});

describe('parseFilters', () => {
	it('defaults to no filters and the first page', () => {
		expect(parseFilters(new URLSearchParams())).toEqual({
			range: 'all',
			tags: [],
			sources: [],
			page: 1
		});
	});

	it('reads repeated tag and source entries', () => {
		const filters = parseFilters(
			new URLSearchParams('range=week&tag=lockbit&tag=akira&source=1&source=3&page=4')
		);
		expect(filters).toEqual({
			range: 'week',
			tags: ['lockbit', 'akira'],
			sources: [1, 3],
			page: 4
		});
	});

	it('drops junk instead of failing', () => {
		const filters = parseFilters(
			new URLSearchParams('range=decade&tag=lockbit&tag=lockbit&source=abc&source=-2')
		);
		expect(filters).toEqual({ range: 'all', tags: ['lockbit'], sources: [], page: 1 });
	});

	it('falls back to the first page for a page that is not a positive integer', () => {
		for (const query of ['page=0', 'page=-3', 'page=2.5', 'page=abc', 'page=']) {
			expect(parseFilters(new URLSearchParams(query)).page).toBe(1);
		}
	});
});

describe('withParam', () => {
	it('replaces the value and keeps the other facets', () => {
		const params = new URLSearchParams('range=day&tag=lockbit');
		expect(withParam(params, PARAM.range, 'month')).toBe('?range=month&tag=lockbit');
	});

	it('drops the key when the value is null', () => {
		const params = new URLSearchParams('range=day&tag=lockbit');
		expect(withParam(params, PARAM.range, null)).toBe('?tag=lockbit');
	});

	it('returns an empty string once nothing is left', () => {
		expect(withParam(new URLSearchParams('range=day'), PARAM.range, null)).toBe('');
	});

	it('returns to the first page when another facet changes', () => {
		const params = new URLSearchParams('range=day&page=4');
		expect(withParam(params, PARAM.range, 'month')).toBe('?range=month');
	});

	it('keeps the other facets when the page itself changes', () => {
		const params = new URLSearchParams('range=day&tag=lockbit&page=4');
		expect(withParam(params, PARAM.page, '5')).toBe('?page=5&range=day&tag=lockbit');
	});
});

describe('toggleParam', () => {
	it('adds a value that is not selected', () => {
		expect(toggleParam(new URLSearchParams('tag=akira'), PARAM.tag, 'lockbit')).toBe(
			'?tag=akira&tag=lockbit'
		);
	});

	it('removes only the matching entry', () => {
		const params = new URLSearchParams('tag=akira&tag=lockbit&range=week');
		expect(toggleParam(params, PARAM.tag, 'akira')).toBe('?range=week&tag=lockbit');
	});

	it('returns to the first page', () => {
		expect(toggleParam(new URLSearchParams('page=3'), PARAM.tag, 'akira')).toBe('?tag=akira');
	});

	it('does not mutate the params it was given', () => {
		const params = new URLSearchParams('tag=akira');
		toggleParam(params, PARAM.tag, 'lockbit');
		expect(params.getAll('tag')).toEqual(['akira']);
	});
});
