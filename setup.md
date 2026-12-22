# sandbox.directory — development setup

This doc is for people hacking on the app. End users only need [sandbox.directory](https://sandbox.directory) and the root [README.md](./README.md).

## Stack

React 19, React Router 7 (route loaders), Tailwind CSS 4 (`@tailwindcss/vite`), Vite 6, TypeScript (strict).

## App commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm test
```

## Provider inventory

| Artifact                                                                     | Role                          |
| ---------------------------------------------------------------------------- | ----------------------------- |
| [`public/agent-sandbox-providers.json`](public/agent-sandbox-providers.json) | **Canonical inventory** for the UI |
| [`public/provider-company-profiles.json`](public/provider-company-profiles.json) | **Enriched company profiles** (slug → Firecrawl extract) |

Edit inventory directly; company profiles are generated with `npm run enrich:profiles` (one Firecrawl `v2/scrape`+json call per provider, resumable, throttled). The app validates both when loading at runtime.

### Resume enrichment (Cursor Cloud Agent)

**Cloud Agent prompt** (paste into a new Cloud Agent on branch `feat/provider-company-profiles`):

```text
Run npm run enrich:profiles until inventory source count is 0 or only firecrawl_error without extract. Single process, concurrency 2. FIRECRAWL_API_KEY in env. Commit profiles JSON when done.
```

1. Export `FIRECRAWL_API_KEY` (local `.env` is gitignored).
2. Run **one** process: `npm run enrich:profiles` (default `--concurrency 2`). Do not start a second enrich job in parallel.
3. The queue **skips** rows already marked `source: "firecrawl"` and **retries** `inventory` fallbacks plus failed stubs (`firecrawl_error`).
4. Do **not** run `npm run profiles:inventory-fallback` to finish Firecrawl work—it backfills inventory rows and must not replace enriched Firecrawl data.
5. Progress counts:

```bash
node -e "const p=require('./public/provider-company-profiles.json');const v=Object.values(p);console.log({total:Object.keys(p).length,firecrawl:v.filter(x=>x.source==='firecrawl').length,inventory:v.filter(x=>x.source==='inventory').length,firecrawl_error:v.filter(x=>x.firecrawl_error).length})"
```

Stop when `inventory` is `0` or only irrecoverable `firecrawl_error` rows remain without `company_description`.

## Key paths

| Area           | Location              |
| -------------- | --------------------- |
| Routes / pages | `src/routes/`         |
| UI components  | `src/components/`     |
| Site constants | `src/lib/site.ts`     |
| Zod schema     | `src/schemas/provider.ts` |

Production site config: `SITE_ORIGIN` and GitHub URLs in `src/lib/site.ts`.

## Deploy (Vercel)

[`vercel.json`](./vercel.json) pins build/install commands, `dist` output, SPA rewrites, cache headers, and apex → `www` redirects so the Vercel dashboard can stay on defaults.

1. Import [github.com/sandbox-kit/directory](https://github.com/sandbox-kit/directory) in Vercel (Vite is auto-detected; the file overrides details).
2. **Production branch:** `main`.
3. **Domains:** add `www.sandbox.directory` (primary) and `sandbox.directory` (apex → `www` redirect in `vercel.json` once both are assigned).

Local preview of the production build:

```bash
npm run build && npx vercel deploy --prebuilt
```