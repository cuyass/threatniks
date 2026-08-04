import { describe, it, expect, vi } from 'vitest';
import { fetchFeed } from './parser';

const { mockParseURL } = vi.hoisted(() => {
  return {
    mockParseURL: vi.fn().mockResolvedValue({
      items: [
        {
          title: 'Mock Article',
          link: 'https://example.com/article-1',
          contentSnippet: 'Test summary',
          pubDate: '2026-08-01T10:00:00Z'
        },
        {
          title: undefined,
          link: 'https://example.com/article-2',
          content: 'Content without snippet',
          pubDate: undefined
        }
      ]
    })
  };
});

vi.mock('rss-parser', () => {
  return {
    default: vi.fn().mockImplementation(function (this: any) {
      this.parseURL = mockParseURL;
    })
  };
});

describe('fetchFeed', () => {
  it('maps feed items correctly', async () => {
    const items = await fetchFeed('https://example.com/feed');

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      title: 'Mock Article',
      url: 'https://example.com/article-1',
      summary: 'Test summary',
      publishedAt: new Date('2026-08-01T10:00:00Z')
    });
  });

  it('uses default values when fields are missing', async () => {
    const items = await fetchFeed('https://example.com/feed');

    expect(items[1].title).toBe('No title');
    expect(items[1].summary).toBe('Content without snippet');
    expect(items[1].publishedAt).toBeNull();
  });
});