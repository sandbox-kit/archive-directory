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
| [`public/agent-sandbox-providers.json`](public/agent-sandbox-providers.json) | **Canonical data** for the UI |

Edit that file directly; the app validates minimal shape when loading at runtime.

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