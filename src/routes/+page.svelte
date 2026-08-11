<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Written out in full rather than composed: Tailwind only ships classes it
	// can see as literals in the source.
	const CATEGORY_STYLES: Record<string, string> = {
		threat_actor: 'border-alert/40 text-alert',
		malware: 'border-signal/40 text-signal',
		cve: 'border-cyan/40 text-cyan',
		ttp: 'border-border text-gray-400',
		sector: 'border-border text-gray-500',
		region: 'border-border text-gray-500',
		other: 'border-border text-gray-500'
	};

	const SEVERITY_STYLES = {
		urgent: {
			card: 'border-alert/60 hover:border-alert',
			badge: 'bg-alert text-ink'
		},
		important: {
			card: 'border-signal/40 hover:border-signal',
			badge: 'bg-signal text-ink'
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

<div class="min-h-screen bg-ink text-gray-100">
	<header class="border-b border-border px-6 py-8">
		<p class="font-mono text-xs tracking-[0.3em] text-cyan">THREATNIKS // CTI FEED</p>
		<h1 class="mt-2 font-sans text-3xl font-semibold text-white">Latest intelligence</h1>
		<p class="mt-1 font-mono text-sm text-gray-500">
			{data.articles.length} articles tracked
		</p>
	</header>

	<main class="grid grid-cols-1 gap-4 px-6 py-8 md:grid-cols-2 lg:grid-cols-3">
		{#each data.articles as article (article.id)}
			{@const severity = severityStyle(article.severity)}
			<!-- article.url is an external feed link, not a SvelteKit route, so resolve() does not apply -->
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={article.url}
				target="_blank"
				rel="noopener noreferrer"
				class="group flex flex-col rounded-md border bg-surface p-5 transition-colors {severity
					? severity.card
					: 'border-border hover:border-signal/50'}"
			>
				<div class="flex items-center justify-between">
					<span
						class="rounded-sm border border-cyan/30 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] tracking-widest text-cyan"
					>
						{article.sourceName.toUpperCase()}
					</span>
					<span class="font-mono text-[10px] text-gray-500">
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

				<h2
					class="mt-3 font-sans text-base leading-snug font-semibold text-gray-100 group-hover:text-signal"
				>
					{article.title}
				</h2>

				{#if article.summary}
					<p class="mt-2 line-clamp-3 font-sans text-sm text-gray-400">
						{article.summary}
					</p>
				{/if}

				{#if article.tags.length}
					<ul class="mt-3 flex flex-wrap gap-1.5">
						{#each article.tags.slice(0, MAX_VISIBLE_TAGS) as tag (tag.name)}
							<li
								class="rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-wider {CATEGORY_STYLES[
									tag.category
								]}"
							>
								{tag.name.toUpperCase()}
							</li>
						{/each}
						{#if article.tags.length > MAX_VISIBLE_TAGS}
							<li class="px-1 py-0.5 font-mono text-[10px] text-gray-600">
								+{article.tags.length - MAX_VISIBLE_TAGS}
							</li>
						{/if}
					</ul>
				{/if}

				<span class="mt-4 font-mono text-[10px] text-gray-600 group-hover:text-signal">
					READ SOURCE →
				</span>
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
	</main>
</div>
