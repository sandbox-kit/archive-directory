/**
 * One Firecrawl v2 scrape+json per provider (max 451 API calls).
 * Resumes from public/provider-company-profiles.json — skips successful Firecrawl rows;
 * re-scrapes inventory fallbacks and failed stubs.
 *
 * Usage:
 *   npx tsx scripts/enrich-company-profiles.ts
 *   npx tsx scripts/enrich-company-profiles.ts --limit 5
 *   npx tsx scripts/enrich-company-profiles.ts --slug e2b
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PROVIDER_EXTRACT_SCHEMA,
  PROVIDER_EXTRACT_SYSTEM_PROMPT,
} from "./firecrawl-provider-schema.ts";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const providersPath = join(repoRoot, "public", "agent-sandbox-providers.json");
const profilesPath = join(
  repoRoot,
  "public",
  "provider-company-profiles.json",
);

type ProviderDoc = { description?: string; link: string };
type ProviderRow = {
  slug: string;
  name: string;
  website: string;
  docs?: ProviderDoc[];
  display_name?: string;
};

type FundingRound =
  | "PRE_SEED"
  | "SEED"
  | "SERIES_A"
  | "SERIES_B"
  | "SERIES_C"
  | "SERIES_D"
  | "SERIES_E"
  | "SERIES_F"
  | "SERIES_G"
  | "SERIES_H"
  | "SERIES_I"
  | "SERIES_J"
  | "SERIES_K"
  | "SERIES_L"
  | "GROWTH"
  | "PUBLIC"
  | "ACQUIRED"
  | "BOOTSTRAPPED"
  | "UNKNOWN";

export type ProviderCompanyProfile = {
  company_description?: string;
  docs_url?: string;
  logo_url?: string;
  funding?: {
    is_bootstrapped: boolean;
    round: FundingRound;
    funding_notes?: string;
  };
  services?: Array<{
    name: string;
    description: string;
    isolation_summary?: string;
    categories: string[];
  }>;
  pricing?: {
    summary: string;
    currency?: string;
    billing_models?: string[];
    tiers?: Array<{
      name: string;
      fee_display: string;
      notes?: string;
    }>;
  };
  product_active?: boolean;
  ci_runners?: boolean;
  agent_sandboxes?: boolean;
  extracted_at?: string;
  scrape_url?: string;
  firecrawl_error?: string;
  source?: "firecrawl" | "inventory";
};

type ProfilesMap = Record<string, ProviderCompanyProfile>;

const API_KEY = process.env.FIRECRAWL_API_KEY;
if (!API_KEY) {
  console.error("FIRECRAWL_API_KEY is required (set in .env)");
  process.exit(1);
}

function parseArgs(argv: string[]) {
  let limit: number | undefined;
  let slugFilter: string | undefined;
  let concurrency = 2;
  let force = false;
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--limit" && argv[i + 1]) limit = Number(argv[++i]);
    else if (a === "--slug" && argv[i + 1]) slugFilter = argv[++i]!.toLowerCase();
    else if (a === "--concurrency" && argv[i + 1])
      concurrency = Math.max(1, Number(argv[++i]));
    else if (a === "--force") force = true;
  }
  return { limit, slugFilter, concurrency, force };
}

function loadProfiles(): ProfilesMap {
  try {
    return JSON.parse(readFileSync(profilesPath, "utf8")) as ProfilesMap;
  } catch {
    return {};
  }
}

function stubProfile(row: ProviderRow): ProviderCompanyProfile {
  return {
    scrape_url: pickScrapeUrl(row),
    extracted_at: new Date().toISOString(),
  };
}

/** Every catalog slug has a map entry; never drop keys that already exist on disk. */
function ensureProviderStubs(
  map: ProfilesMap,
  providers: ProviderRow[],
): ProfilesMap {
  for (const row of providers) {
    if (!map[row.slug]) map[row.slug] = stubProfile(row);
  }
  return map;
}

/**
 * Re-read disk and merge so concurrent runs cannot last-write-wins away keys.
 * `updates` should only contain slugs changed in this process.
 */
function persistProfiles(
  updates: ProfilesMap,
  providers: ProviderRow[],
): void {
  const onDisk = loadProfiles();
  const merged: ProfilesMap = { ...onDisk, ...updates };
  ensureProviderStubs(merged, providers);
  mkdirSync(dirname(profilesPath), { recursive: true });
  writeFileSync(profilesPath, `${JSON.stringify(merged, null, 2)}\n`);
}

/** One successful scrape per provider; inventory rows are upgraded, not skipped. */
function needsFirecrawlEnrichment(
  existing: ProviderCompanyProfile | undefined,
): boolean {
  if (!existing) return true;
  if (existing.source === "firecrawl") return false;
  if (existing.source === "inventory") return true;
  if (!existing.extracted_at) return true;
  if (
    existing.firecrawl_error &&
    !(existing.company_description?.trim())
  ) {
    return true;
  }
  if (existing.extracted_at && existing.company_description?.trim()) {
    return false;
  }
  return true;
}

function pickScrapeUrl(row: ProviderRow): string {
  const docs = row.docs ?? [];
  const website = row.website.replace(/\/$/, "");
  const isGithubBlob = (url: string) => url.includes("github.com") && url.includes("/blob/");
  const pricing = docs.find(
    (d) =>
      /pricing|billing/i.test(d.description ?? "") &&
      d.link &&
      !isGithubBlob(d.link),
  );
  const docsHub = docs.find(
    (d) =>
      /documentation hub/i.test(d.description ?? "") &&
      d.link &&
      !isGithubBlob(d.link),
  );
  if (pricing?.link) return pricing.link.replace(/\/$/, "");
  if (docsHub?.link) return docsHub.link.replace(/\/$/, "");
  if (!website.includes("github.com")) return website;
  const ghRepo = docs.find(
    (d) => d.link.includes("github.com") && !isGithubBlob(d.link),
  );
  return ghRepo?.link.replace(/\/$/, "") ?? website;
}

let throttleChain: Promise<void> = Promise.resolve();
const MIN_MS_BETWEEN_CALLS = 400;

function throttleFirecrawl(): Promise<void> {
  const run = throttleChain.then(async () => {
    await sleep(MIN_MS_BETWEEN_CALLS);
  });
  throttleChain = run.catch(() => undefined);
  return run;
}

function isRetryableFirecrawlError(message: string): boolean {
  return /rate limit|too many requests|retry after/i.test(message);
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function firecrawlExtract(url: string): Promise<{
  data: ProviderCompanyProfile | null;
  error?: string;
  retryable?: boolean;
}> {
  await throttleFirecrawl();
  const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      url,
      onlyMainContent: false,
      timeout: 90000,
      formats: [
        {
          type: "json",
          schema: PROVIDER_EXTRACT_SCHEMA,
          prompt: PROVIDER_EXTRACT_SYSTEM_PROMPT,
        },
      ],
    }),
  });

  const body = (await res.json()) as {
    success?: boolean;
    error?: string;
    data?: { json?: ProviderCompanyProfile };
  };

  if (!res.ok || !body.success) {
    const error = body.error ?? `HTTP ${res.status}`;
    return {
      data: null,
      error,
      retryable: isRetryableFirecrawlError(error) || res.status === 429,
    };
  }

  const json = body.data?.json;
  if (!json || typeof json !== "object") {
    return { data: null, error: "empty json extraction", retryable: false };
  }

  return { data: json };
}

async function firecrawlExtractWithRetry(
  url: string,
  maxAttempts = 5,
): Promise<{ data: ProviderCompanyProfile | null; error?: string }> {
  let lastError: string | undefined;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await firecrawlExtract(url);
    if (result.data) return { data: result.data };
    lastError = result.error;
    if (!result.retryable || attempt === maxAttempts) break;
    const waitMs = Math.min(60_000, 2500 * 2 ** (attempt - 1));
    process.stdout.write(`retry in ${Math.round(waitMs / 1000)}s … `);
    await sleep(waitMs);
  }
  return { data: null, error: lastError };
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;

  async function worker() {
    for (;;) {
      const i = next++;
      if (i >= items.length) break;
      results[i] = await fn(items[i]!, i);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () =>
      worker(),
    ),
  );
  return results;
}

async function main() {
  const { limit, slugFilter, concurrency, force } = parseArgs(process.argv);
  const providers = JSON.parse(readFileSync(providersPath, "utf8")) as ProviderRow[];
  const profiles = ensureProviderStubs(loadProfiles(), providers);
  const sessionUpdates: ProfilesMap = {};
  persistProfiles(sessionUpdates, providers);
  Object.assign(profiles, loadProfiles());

  let queue = providers;
  if (slugFilter) {
    queue = queue.filter((p) => p.slug.toLowerCase() === slugFilter);
  }
  if (!force) {
    queue = queue.filter((p) => needsFirecrawlEnrichment(profiles[p.slug]));
  }
  if (limit !== undefined && limit > 0) {
    queue = queue.slice(0, limit);
  }

  console.log(
    `Enriching ${queue.length} providers (${providers.length} total, concurrency ${concurrency})`,
  );

  let apiCalls = 0;
  const started = Date.now();

  await mapPool(queue, concurrency, async (row) => {
    const scrapeUrl = pickScrapeUrl(row);
    apiCalls++;
    const label = `${row.slug} (${scrapeUrl})`;
    process.stdout.write(`[${apiCalls}/${queue.length}] ${label} … `);

    try {
      const { data, error } = await firecrawlExtractWithRetry(scrapeUrl);
      if (!data) {
        console.log(`fail: ${error ?? "unknown"}`);
        if (!isRetryableFirecrawlError(error ?? "")) {
          const failed: ProviderCompanyProfile = {
            ...(profiles[row.slug] ?? {}),
            scrape_url: scrapeUrl,
            extracted_at: new Date().toISOString(),
            firecrawl_error: error,
          };
          profiles[row.slug] = failed;
          sessionUpdates[row.slug] = failed;
          persistProfiles(sessionUpdates, providers);
        }
        return;
      }
      const profile: ProviderCompanyProfile = {
        ...data,
        scrape_url: scrapeUrl,
        extracted_at: new Date().toISOString(),
        source: "firecrawl",
      };
      profiles[row.slug] = profile;
      sessionUpdates[row.slug] = profile;
      persistProfiles(sessionUpdates, providers);
      console.log("ok");
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      const failed: ProviderCompanyProfile = {
        ...(profiles[row.slug] ?? {}),
        scrape_url: scrapeUrl,
        extracted_at: new Date().toISOString(),
        firecrawl_error: message,
      };
      profiles[row.slug] = failed;
      sessionUpdates[row.slug] = failed;
      persistProfiles(sessionUpdates, providers);
      console.log(`fail: ${message}`);
    }
  });

  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`Done. Firecrawl calls this run: ${apiCalls}. Elapsed: ${elapsed}s`);
  console.log(`Wrote ${profilesPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});