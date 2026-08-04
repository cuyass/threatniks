import Parser from 'rss-parser';

const parser = new Parser();

export async function fetchFeed(feedUrl: string) {
  const feed = await parser.parseURL(feedUrl);
  
  return feed.items.map((item) => ({
    title: item.title ?? 'Sin título',
    url: item.link ?? '',
    summary: item.contentSnippet ?? item.content ?? null,
    publishedAt: item.pubDate ? new Date(item.pubDate) : null
  }));
}