/** JSON schema for a single Firecrawl v2 scrape+json call per provider. */
export const PROVIDER_EXTRACT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    company_description: {
      type: "string",
      description:
        "1–3 sentences describing what this company does, grounded in official site copy.",
    },
    docs_url: {
      type: "string",
      description:
        "Primary official documentation URL if linked on scraped pages; otherwise empty string.",
    },
    logo_url: {
      type: "string",
      description:
        "Absolute HTTPS logo or favicon URL if present on page; otherwise empty string.",
    },
    funding: {
      type: "object",
      additionalProperties: false,
      properties: {
        is_bootstrapped: { type: "boolean" },
        round: {
          type: "string",
          enum: [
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
          ],
        },
        funding_notes: { type: "string" },
      },
      required: ["is_bootstrapped", "round"],
    },
    services: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          isolation_summary: { type: "string" },
          categories: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["name", "description", "categories"],
      },
    },
    pricing: {
      type: "object",
      additionalProperties: false,
      properties: {
        summary: { type: "string" },
        currency: { type: "string" },
        billing_models: {
          type: "array",
          items: { type: "string" },
        },
        tiers: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              fee_display: { type: "string" },
              notes: { type: "string" },
            },
            required: ["name", "fee_display"],
          },
        },
      },
      required: ["summary"],
    },
    product_active: { type: "boolean" },
    ci_runners: { type: "boolean" },
    agent_sandboxes: { type: "boolean" },
  },
  required: [
    "company_description",
    "funding",
    "services",
    "pricing",
    "product_active",
    "ci_runners",
    "agent_sandboxes",
  ],
} as const;

export const PROVIDER_EXTRACT_SYSTEM_PROMPT = `You extract directory data from one provider's official website in a single pass. Use only this company's domains—product pages, docs, pricing, security/architecture, about, changelog, and status—not third-party directories, comparisons, or news.

Scope matches sandbox discovery: first-party operators that build, host, and sell their own sandboxes, remote code execution, browser sandboxes, and/or hosted CI runners. List real products they run, not vendors they mention. If the site is primarily a marketplace, directory, or link index, set product_active, ci_runners, and agent_sandboxes to false and return an empty services array.

Recency: prefer current official pages; do not treat deprecated plans or shut-down products as active. When sources conflict on the same site, trust the newest official material. Use JSON-LD, nav copy, and on-page pricing tables when present.

Fill every schema field from on-page evidence. Use empty strings for unknown URLs, notes, currency, or isolation when not stated. Funding: infer bootstrapped vs venture-backed from public claims; use UNKNOWN round when unclear. Services: one entry per distinct execution product with isolation summarized from trust/security docs. Pricing: copy published numbers and tier names faithfully. Set ci_runners and agent_sandboxes from what this company actually offers today.`;