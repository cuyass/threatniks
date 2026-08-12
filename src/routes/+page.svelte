<script lang="ts">
	import type { PageData } from './$types';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import { CATEGORY_STYLES } from '$lib/tag-styles';

	let { data }: { data: PageData } = $props();

	// Severity is carried by a left border plus a solid badge, never by the
	// whole card outline: the accent has to stay scarce to keep meaning
	// anything in a grid of fifty.
	const SEVERITY_STYLES = {
		urgent: {
			card: 'border-l-red',
			badge: 'bg-red text-on-red'
		},
		important: {
			card: 'border-l-mustard',
			badge: 'bg-mustard text-ink'
		}
	};

	const MAX_VISIBLE_TAGS = 6;

	function severityStyle(severity: string | null) {
		return SEVERITY_STYLES[severity as keyof typeof SEVERITY_STYLES] ?? null;
	}

	function formatDate(date: Date | null) {
		if (!date) return 'UNKNOWN DATE';
		return new Intl.DateTimeFormat('en-GB', {
			day: '2-digit',
			month: 'short',
			year: 'numeric'
		})
			.format(new Date(date))
			.toUpperCase();
	}
</script>

<svelte:head>
	<title>Threatniks, a CTI Feed</title>
</svelte:head>

<div class="min-h-screen bg-ink text-text">
	<header class="flex items-start justify-between gap-4 border-b border-border px-6 py-8">
		<div>
			<p class="font-mono text-xs tracking-[0.3em] text-mustard">THREATNIKS // CTI FEED</p>
			<h1 class="mt-2 font-display text-4xl tracking-tighter text-text uppercase md:text-5xl">
				Latest intelligence
			</h1>
		</div>
		<ThemeToggle />
	</header>

	<FilterBar
		filters={data.filters}
		sources={data.sources}
		tags={data.tags}
		total={data.total}
		shown={data.articles.length}
	/>

	{#if !data.articles.length}
		<p class="px-6 py-16 text-center font-mono text-sm text-text-secondary">
			NO ARTICLES MATCH THESE FILTERS.
		</p>
	{/if}

	<main class="grid grid-cols-1 gap-4 px-6 py-8 md:grid-cols-2 lg:grid-cols-3">
		{#each data.articles as article (article.id)}
			{@const severity = severityStyle(article.severity)}
			<!-- article.url is an external feed link, not a SvelteKit route, so resolve() does not apply -->
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<!-- Hover lifts the background rather than the border: recolouring the
			     outline would wipe out the severity accent on the left edge. -->
			<a
				href={article.url}
				target="_blank"
				rel="noopener noreferrer"
				class="group flex flex-col border border-l-4 border-border bg-surface p-5 transition-colors hover:bg-border/40 {severity
					? severity.card
					: 'border-l-border'}"
			>
				<div class="flex items-center justify-between">
					<span
						class="border border-border px-2 py-0.5 font-mono text-[10px] tracking-widest text-text-secondary"
					>
						{article.sourceName.toUpperCase()}
					</span>
					<span class="font-mono text-[10px] text-text-muted">
						{formatDate(article.publishedAt)}
					</span>
				</div>

				{#if severity}
					<span
						class="mt-3 self-start px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest {severity.badge}"
					>
						{article.severity?.toUpperCase()}
					</span>
				{/if}

				<h2 class="mt-3 font-display text-lg leading-tight tracking-tight text-text">
					{article.title}
				</h2>

				{#if article.summary}
					<p class="mt-2 line-clamp-3 font-sans text-sm text-text-secondary">
						{article.summary}
					</p>
				{/if}

				{#if article.tags.length}
					<ul class="mt-3 flex flex-wrap gap-1.5">
						{#each article.tags.slice(0, MAX_VISIBLE_TAGS) as tag (tag.name)}
							<li
								class="border px-1.5 py-0.5 font-mono text-[10px] tracking-wider {CATEGORY_STYLES[
									tag.category
								]}"
							>
								{tag.name.toUpperCase()}
							</li>
						{/each}
						{#if article.tags.length > MAX_VISIBLE_TAGS}
							<li class="px-1 py-0.5 font-mono text-[10px] text-text-muted">
								+{article.tags.length - MAX_VISIBLE_TAGS}
							</li>
						{/if}
					</ul>
				{/if}

				<span class="mt-4 font-mono text-[10px] text-text-muted group-hover:text-text">
					READ SOURCE →
				</span>
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
	</main>
</div>
