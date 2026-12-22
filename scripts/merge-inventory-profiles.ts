/**
 * Fills missing provider-company-profiles entries from canonical inventory
 * (no Firecrawl). Firecrawl extracts are never overwritten.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pickScrapeUrl } from "./pick-scrape-url.ts";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const providersPath = join(repoRoot, "public", "agent-sandbox-providers.json");
const profilesPath = join(
  repoRoot,
  "public",
  "provider-company-profiles.json",
);

type ProviderRow = {
  slug: string;
  name: string;
  display_name?: string;
  website: string;
  category_guess?: string;
  offering_type?: string;
  availability?: string;
  launch_stage?: string;
  sandbox_capabilities?: string[];
  isolation?: string[];
  isolation_technologies?: string[];
  docs?: Array<{ description?: string; link: string }>;
  funding?: string[];
  provider_status?: string;
  discovery?: string[];
};

type Profile = Record<string, unknown>;

function isInventoryProfile(profile: Profile): boolean {
  return profile.source === "inventory";
}

function isFirecrawlProfile(profile: Profile): boolean {
  return profile.source === "firecrawl";
}

/** Firecrawl rows and legacy extracts (pre-`source` field) must never be replaced. */
function shouldPreserveProfile(profile: Profile | undefined): boolean {
  if (!profile) return false;
  if (isFirecrawlProfile(profile)) return true;
  if (isInventoryProfile(profile)) return false;

  const extractedAt = profile.extracted_at;
  if (typeof extractedAt !== "string" || !extractedAt.trim()) return false;

  const hasDescription =
    typeof profile.company_description === "string" &&
    profile.company_description.trim().length > 0;
  const onlyErrorStub =
    typeof profile.firecrawl_error === "string" &&
    profile.firecrawl_error.length > 0 &&
    !hasDescription;
  if (onlyErrorStub) return false;

  return true;
}

function inventoryProfile(row: ProviderRow): Profile {
  const caps = row.sandbox_capabilities ?? [];
  const isolation = [
    ...(row.isolation ?? []),
    ...(row.isolation_technologies ?? []).map((t) => t.replaceAll("_", " ")),
  ];
  const docsUrl =
    row.docs?.find((d) => /documentation hub/i.test(d.description ?? ""))
      ?.link ?? "";
  const pricingDoc = row.docs?.find((d) =>
    /pricing|billing/i.test(d.description ?? ""),
  )?.link;

  const capPhrase =
    caps.length > 0
      ? `Offers ${caps.slice(0, 4).join(", ").replaceAll("_", " ")} environments.`
      : "";

  const category = row.category_guess?.trim() ?? "Agent sandbox provider";

  return {
    company_description: `${row.display_name ?? row.name} — ${category}. ${capPhrase}`.trim(),
    docs_url: docsUrl,
    funding: {
      is_bootstrapped: false,
      round: "UNKNOWN",
      funding_notes: (row.funding ?? []).join("; "),
    },
    services: [
      {
        name: row.display_name ?? row.name,
        description: category,
        isolation_summary: isolation.slice(0, 3).join(" · ") || "",
        categories: caps.length > 0 ? caps : ["custom"],
      },
    ],
    pricing: {
      summary: pricingDoc
        ? "Pricing published on the vendor site; open the pricing link below for current plans."
        : "Pricing not indexed in the inventory; check the vendor website.",
      currency: "",
      billing_models: [],
      tiers: [],
    },
    product_active: row.provider_status !== "shutdown",
    ci_runners: caps.includes("ci_runner"),
    agent_sandboxes: true,
    extracted_at: new Date().toISOString(),
    scrape_url: pickScrapeUrl(row),
    source: "inventory",
  };
}

function main() {
  const providers = JSON.parse(readFileSync(providersPath, "utf8")) as ProviderRow[];
  let profiles: Record<string, Profile> = {};
  try {
    profiles = JSON.parse(readFileSync(profilesPath, "utf8")) as Record<
      string,
      Profile
    >;
  } catch {
    profiles = {};
  }

  let added = 0;
  let preserved = 0;
  let backfilledSource = 0;
  for (const row of providers) {
    const existing = profiles[row.slug];
    if (shouldPreserveProfile(existing)) {
      preserved++;
      if (existing && !existing.source && !isInventoryProfile(existing)) {
        existing.source = "firecrawl";
        backfilledSource++;
      }
      continue;
    }
    profiles[row.slug] = inventoryProfile(row);
    added++;
  }

  writeFileSync(profilesPath, `${JSON.stringify(profiles, null, 2)}\n`);
  const firecrawlCount = Object.values(profiles).filter(isFirecrawlProfile)
    .length;
  const inventoryCount = Object.values(profiles).filter(isInventoryProfile)
    .length;
  console.log(
    `Profiles: ${Object.keys(profiles).length} total, ${preserved} preserved (firecrawl/rich), ${backfilledSource} source backfilled, ${added} inventory fallbacks written.`,
  );
  console.log(
    `Sources: firecrawl=${firecrawlCount}, inventory=${inventoryCount}`,
  );
}

main();