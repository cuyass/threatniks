# Threatniks

A personal Cyber Threat Intelligence reader. It pulls articles from a dozen CTI sources once a day, tags them by threat actor, malware, CVE, technique, sector and region, and lays them out as a dense, filterable card feed.

The look is soviet/constructivist/brutalist: heavy condensed type, solid offset blocks, high contrast. Dark by default, with a warm "newsprint" light theme.

## Features

- **Daily ingestion** from 12 RSS sources, deduplicated by URL.
- **Automatic tagging** at ingestion time, from a hand-tuned dictionary plus a CVE pattern. Tags show on each card as chips; named threats (actors, malware, CVEs) are highlighted.
- **Filtering** by time window (24h / 7d / 30d), tag and source. Every filter lives in the URL, so any view can be bookmarked or shared, and the controls work without JavaScript.
- **Pagination**, 15 articles per page.
- **Light and dark themes**, remembered per browser, with no flash on load.

## Sources

Krebs on Security · The Hacker News · Unit 42 · BleepingComputer · The Record · Cisco Talos · Securelist · Check Point Research · Malwarebytes Labs · The DFIR Report · CISA Advisories · NCSC UK

The list lives in `scripts/seed-sources.ts`.

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (Postgres) with [Drizzle ORM](https://orm.drizzle.team/) over `postgres.js`
- [Vercel](https://vercel.com/) for hosting and the daily cron
- Prettier, ESLint, Vitest, Playwright

## Getting started

Requires Node and [pnpm](https://pnpm.io/).

```sh
pnpm install
cp .env.example .env
```

Fill in `.env`:

| Variable       | What it is                                                     |
| -------------- | -------------------------------------------------------------- |
| `DATABASE_URL` | Postgres connection string (Supabase, or the local Docker one) |
| `CRON_SECRET`  | Shared secret the ingestion endpoint checks                    |

Then register the sources and pull the first batch of articles:

```sh
pnpm sources:seed
pnpm ingest:now
pnpm dev
```

For a local database instead of Supabase, `pnpm db:start` runs Postgres in Docker.

## Scripts

| Command              | What it does                                           |
| -------------------- | ------------------------------------------------------ |
| `pnpm dev`           | Start the dev server                                   |
| `pnpm build`         | Production build                                       |
| `pnpm sources:seed`  | Insert or update the source list (safe to re-run)      |
| `pnpm ingest:now`    | Run the cron's ingestion locally                       |
| `pnpm tags:backfill` | Re-tag every stored article, after a dictionary change |
| `pnpm check`         | Type-check                                             |
| `pnpm lint`          | Prettier + ESLint                                      |
| `pnpm test:unit`     | Vitest                                                 |

## How ingestion works

Vercel calls `GET /api/cron/ingest` once a day (`vercel.json`). The endpoint requires `Authorization: Bearer $CRON_SECRET`, fetches every source in parallel, inserts the new articles and tags them. A failing feed is reported in the response without stopping the others.

The tagging dictionary is in `src/lib/server/tagging/dictionary.ts`. Adding an entry is enough for it to be picked up on the next run; `pnpm tags:backfill` applies it to older articles.

## Project status

A personal project, built in my spare time. Ideas on the list: marking articles as read, and a weekly view.
