<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { ResolvedPathname } from '$app/types';
	import {
		PARAM,
		TIME_RANGES,
		TIME_RANGE_LABELS,
		hasActiveFilters,
		toggleParam,
		withParam,
		type Filters,
		type TimeRange
	} from '$lib/filters';
	import { CATEGORY_STYLES, CHIP_SELECTED, CHIP_UNSELECTED } from '$lib/tag-styles';

	type Props = {
		filters: Filters;
		sources: { id: number; name: string; count: number }[];
		/** `category` keys into CATEGORY_STYLES; it is not narrowed here so the
		 *  component stays clear of the server-only tagging module. */
		tags: { name: string; category: string; count: number }[];
		/** Articles matching the filters, across every page. */
		total: number;
		/** 1-based inclusive bounds of the page rendered below; `from` is 0 when
		 *  nothing matches. */
		from: number;
		to: number;
	};

	let { filters, sources, tags, total, from, to }: Props = $props();

	// Every control is a link, so the filtered view is shareable and keeps
	// working before hydration. resolve() supplies the app base; it only takes
	// literal routes, so the query string is appended afterwards and the result
	// is restated as ResolvedPathname — which is what marks these as resolved
	// internal links for `svelte/no-navigation-without-resolve`.
	const base = resolve('/');
	const href = (query: string) => `${base}${query}` as ResolvedPathname;

	const params = $derived(page.url.searchParams);

	const rangeHref = (value: TimeRange) =>
		href(withParam(params, PARAM.range, value === 'all' ? null : value));

	const tagHref = (name: string) => href(toggleParam(params, PARAM.tag, name));

	const sourceHref = (id: number) => href(toggleParam(params, PARAM.source, String(id)));

	const active = $derived(hasActiveFilters(filters));
</script>

<section class="border-b border-border px-6 py-4" aria-label="Filters" data-sveltekit-noscroll>
	<div class="flex flex-col gap-3">
		<!-- Time window: single choice, so the current one replaces the previous. -->
		<div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
			<span class="w-16 shrink-0 font-mono text-[10px] tracking-widest text-text-muted">
				WINDOW
			</span>
			<div class="flex flex-wrap gap-1.5" role="group" aria-label="Time window">
				{#each TIME_RANGES as value (value)}
					{@const selected = filters.range === value}
					<a
						href={rangeHref(value)}
						aria-current={selected ? 'true' : undefined}
						class="border px-2 py-0.5 font-mono text-[10px] tracking-widest transition-colors {selected
							? CHIP_SELECTED
							: CHIP_UNSELECTED}"
					>
						{TIME_RANGE_LABELS[value]}
					</a>
				{/each}
			</div>
		</div>

		{#if tags.length}
			<!-- Tags and sources are multi-select: several selections widen the
			     result within the facet, and narrow it across facets. -->
			<div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
				<span class="w-16 shrink-0 font-mono text-[10px] tracking-widest text-text-muted">
					TAGS
				</span>
				<ul class="flex flex-wrap gap-1.5">
					{#each tags as tag (tag.name)}
						{@const selected = filters.tags.includes(tag.name)}
						<li>
							<a
								href={tagHref(tag.name)}
								aria-label="{selected ? 'Remove' : 'Add'} tag filter {tag.name}"
								class="inline-flex items-baseline gap-1 border px-1.5 py-0.5 font-mono text-[10px] tracking-wider transition-colors {selected
									? CHIP_SELECTED
									: CATEGORY_STYLES[tag.category] + ' hover:border-text-muted hover:text-text'}"
							>
								{tag.name.toUpperCase()}
								<!-- Counts sit one step below the label, but not on
								     --color-text-muted: at 10px that is already the
								     known sub-AA pairing on the cards. -->
								<span class={selected ? 'text-ink/60' : 'text-text-secondary'}>{tag.count}</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if sources.length}
			<div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
				<span class="w-16 shrink-0 font-mono text-[10px] tracking-widest text-text-muted">
					SOURCES
				</span>
				<ul class="flex flex-wrap gap-1.5">
					{#each sources as source (source.id)}
						{@const selected = filters.sources.includes(source.id)}
						<li>
							<a
								href={sourceHref(source.id)}
								aria-label="{selected ? 'Remove' : 'Add'} source filter {source.name}"
								class="inline-flex items-baseline gap-1 border px-2 py-0.5 font-mono text-[10px] tracking-widest transition-colors {selected
									? CHIP_SELECTED
									: CHIP_UNSELECTED}"
							>
								{source.name.toUpperCase()}
								<span class={selected ? 'text-ink/60' : 'text-text-secondary'}>{source.count}</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
			<span class="w-16 shrink-0" aria-hidden="true"></span>
			<p class="font-mono text-[10px] tracking-widest text-text-secondary" aria-live="polite">
				{#if to - from + 1 < total}
					SHOWING {from}–{to} OF {total} ARTICLES
				{:else}
					{total} {total === 1 ? 'ARTICLE' : 'ARTICLES'}
				{/if}
			</p>
			{#if active}
				<a
					href={base}
					class="font-mono text-[10px] tracking-widest text-mustard underline-offset-4 hover:underline"
				>
					CLEAR FILTERS
				</a>
			{/if}
		</div>
	</div>
</section>
