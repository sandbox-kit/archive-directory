import { describe, expect, it } from "vitest";
import {
  inferDocsFromSources,
  mergeProviderDocs,
  primaryProviderDocumentation,
  providerHasPricingDoc,
} from "@/schemas/provider-docs";

describe("provider docs", () => {
  it("merges by URL and keeps longer description", () => {
    const merged = mergeProviderDocs(
      [{ description: "Pricing", link: "https://example.com/pricing" }],
      [
        {
          description: "Official pricing and plans",
          link: "https://example.com/pricing/",
        },
      ],
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]?.description).toBe("Official pricing and plans");
  });

  it("picks primary documentation from profile URL then inventory", () => {
    expect(
      primaryProviderDocumentation(
        [
          {
            description: "Pricing / billing",
            link: "https://vendor.io/pricing",
          },
          {
            description: "Sandbox documentation hub",
            link: "https://vendor.io/docs",
          },
        ],
        "https://vendor.io/docs/",
      ),
    ).toMatchObject({
      link: "https://vendor.io/docs",
      description: "Sandbox documentation hub",
    });

    expect(
      primaryProviderDocumentation(
        [
          {
            description: "API reference",
            link: "https://vendor.io/docs/api",
          },
          {
            description: "Official documentation",
            link: "https://vendor.io/docs",
          },
        ],
        null,
      ),
    ).toMatchObject({ link: "https://vendor.io/docs" });

    expect(
      primaryProviderDocumentation(
        [
          {
            description: "Quickstart",
            link: "https://vendor.io/guide",
          },
          {
            description: "Sandbox API",
            link: "https://vendor.io/docs/api",
          },
        ],
        null,
      ),
    ).toMatchObject({ link: "https://vendor.io/docs/api" });
  });

  it("infers pricing URLs from sources", () => {
    const docs = inferDocsFromSources(
      ["https://vendor.io/docs/sandboxes", "https://vendor.io/pricing", "yc"],
      "https://vendor.io",
    );
    expect(docs.some((d) => d.link.includes("/pricing"))).toBe(true);
    expect(providerHasPricingDoc(docs)).toBe(true);
  });
});
