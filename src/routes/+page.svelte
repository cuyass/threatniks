<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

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
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        class="group flex flex-col rounded-md border border-border bg-surface p-5 transition-colors hover:border-signal/50"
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

        <h2
          class="mt-3 font-sans text-base font-semibold leading-snug text-gray-100 group-hover:text-signal"
        >
          {article.title}
        </h2>

        {#if article.summary}
          <p class="mt-2 line-clamp-3 font-sans text-sm text-gray-400">
            {article.summary}
          </p>
        {/if}

        <span class="mt-4 font-mono text-[10px] text-gray-600 group-hover:text-signal">
          READ SOURCE →
        </span>
      </a>
    {/each}
  </main>
</div>