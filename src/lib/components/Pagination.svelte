<script lang="ts">
	import { page as pageState } from '$app/state';
	import { resolve } from '$app/paths';
	import type { ResolvedPathname } from '$app/types';
	import { PARAM, withParam } from '$lib/filters';
	import { CHIP_UNSELECTED } from '$lib/tag-styles';

	type Props = {
		/** Current page, 1-based. */
		current: number;
		/** Total pages, always at least 1. */
		pages: number;
	};

	let { current, pages }: Props = $props();

	// Links, like the filter bar: paging works before hydration and a page is
	// shareable. See FilterBar for why resolve() is applied this way.
	const base = resolve('/');
	const params = $derived(pageState.url.searchParams);

	// Page 1 drops the param instead of writing ?page=1, so the first page and an
	// unpaged link stay the same URL.
	const href = (target: number) =>
		`${base}${withParam(params, PARAM.page, target === 1 ? null : String(target))}` as ResolvedPathname;

	const steps = $derived([
		{ label: '« FIRST', target: 1, enabled: current > 1 },
		{ label: '‹ PREV', target: current - 1, enabled: current > 1 },
		{ label: 'NEXT ›', target: current + 1, enabled: current < pages },
		{ label: 'LAST »', target: pages, enabled: current < pages }
	]);
</script>

{#if pages > 1}
	<nav
		class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-6 py-4"
		aria-label="Pagination"
	>
		<p class="font-mono text-[10px] tracking-widest text-text-secondary">
			PAGE {current} / {pages}
		</p>
		<ul class="flex flex-wrap gap-1.5">
			{#each steps as step (step.label)}
				<li>
					{#if step.enabled}
						<a
							href={href(step.target)}
							class="block border px-2 py-0.5 font-mono text-[10px] tracking-widest transition-colors {CHIP_UNSELECTED}"
						>
							{step.label}
						</a>
					{:else}
						<!-- Rendered as a span, not a disabled link: an <a> with no href is
						     still read out and still focusable in some browsers. -->
						<span
							aria-disabled="true"
							class="block border border-border/50 px-2 py-0.5 font-mono text-[10px] tracking-widest text-text-muted"
						>
							{step.label}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>
{/if}
