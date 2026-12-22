import { z } from "zod";

const fundingRoundSchema = z.enum([
  "PRE_SEED",
  "SEED",
  "SERIES_A",
  "SERIES_B",
  "SERIES_C",
  "SERIES_D",
  "SERIES_E",
  "SERIES_F",
  "SERIES_G",
  "SERIES_H",
  "SERIES_I",
  "SERIES_J",
  "SERIES_K",
  "SERIES_L",
  "GROWTH",
  "PUBLIC",
  "ACQUIRED",
  "BOOTSTRAPPED",
  "UNKNOWN",
]);

export const providerCompanyProfileSchema = z.object({
  company_description: z.string().optional(),
  docs_url: z.string().optional(),
  logo_url: z.string().optional(),
  funding: z
    .object({
      is_bootstrapped: z.boolean(),
      round: fundingRoundSchema,
      funding_notes: z.string().optional(),
    })
    .optional(),
  services: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        isolation_summary: z.string().optional(),
        categories: z.array(z.string()),
      }),
    )
    .optional(),
  pricing: z
    .object({
      summary: z.string(),
      currency: z.string().optional(),
      billing_models: z.array(z.string()).optional(),
      tiers: z
        .array(
          z.object({
            name: z.string(),
            fee_display: z.string(),
            notes: z.string().optional(),
          }),
        )
        .optional(),
    })
    .optional(),
  product_active: z.boolean().optional(),
  ci_runners: z.boolean().optional(),
  agent_sandboxes: z.boolean().optional(),
  extracted_at: z.string().optional(),
  scrape_url: z.string().optional(),
  firecrawl_error: z.string().optional(),
  /** `inventory` = derived from agent-sandbox-providers.json without Firecrawl. */
  source: z.enum(["inventory", "firecrawl"]).optional(),
});

export const providerCompanyProfilesMapSchema = z.record(
  z.string().min(1),
  providerCompanyProfileSchema,
);

export type ProviderCompanyProfile = z.infer<typeof providerCompanyProfileSchema>;
export type ProviderCompanyProfilesMap = z.infer<
  typeof providerCompanyProfilesMapSchema
>;

export const FUNDING_ROUND_LABELS: Record<
  z.infer<typeof fundingRoundSchema>,
  string
> = {
  PRE_SEED: "Pre-seed",
  SEED: "Seed",
  SERIES_A: "Series A",
  SERIES_B: "Series B",
  SERIES_C: "Series C",
  SERIES_D: "Series D",
  SERIES_E: "Series E",
  SERIES_F: "Series F",
  SERIES_G: "Series G",
  SERIES_H: "Series H",
  SERIES_I: "Series I",
  SERIES_J: "Series J",
  SERIES_K: "Series K",
  SERIES_L: "Series L",
  GROWTH: "Growth",
  PUBLIC: "Public",
  ACQUIRED: "Acquired",
  BOOTSTRAPPED: "Bootstrapped",
  UNKNOWN: "Unknown",
};