import { describe, expect, it } from "vitest";
import { githubRepoRoot, isGithubBlob, pickScrapeUrl } from "./pick-scrape-url.ts";

describe("pickScrapeUrl", () => {
  it("prefers documentation hub over pricing on the same site", () => {
    const url = pickScrapeUrl({
      website: "https://namespace.so",
      docs: [
        { description: "Documentation hub", link: "https://namespace.so/docs" },
        { description: "Pricing / billing", link: "https://namespace.so/pricing" },
      ],
    });
    expect(url).toBe("https://namespace.so/docs");
  });

  it("uses official docs for a GitHub website instead of the repo root", () => {
    const url = pickScrapeUrl({
      website: "https://github.com/NVIDIA/OpenShell",
      docs: [
        {
          description: "Documentation hub",
          link: "https://docs.nvidia.com/openshell/latest/about/overview",
        },
        {
          description: "Pricing / billing",
          link: "https://github.com/NVIDIA/OpenShell",
        },
      ],
    });
    expect(url).toBe("https://docs.nvidia.com/openshell/latest/about/overview");
  });

  it("never returns GitHub blob URLs", () => {
    const blob =
      "https://github.com/solcreek/mirage/blob/5642b48ceac9e5cacc01b13f21f79aae265bea25/README.md";
    expect(isGithubBlob(blob)).toBe(true);
    expect(githubRepoRoot(blob)).toBe("https://github.com/solcreek/mirage");
    const url = pickScrapeUrl({
      website: "https://github.com/solcreek/mirage",
      docs: [
        {
          description: "Isolation / security documentation",
          link: blob,
        },
      ],
    });
    expect(url).toBe("https://github.com/solcreek/mirage");
  });

  it("avoids terms and raw API pricing endpoints", () => {
    const url = pickScrapeUrl({
      website: "https://runspawn.com",
      docs: [
        { description: "Terms of service", link: "https://runspawn.com/terms" },
        {
          description: "Documentation hub",
          link: "https://runspawn.com/docs",
        },
      ],
    });
    expect(url).toBe("https://runspawn.com/docs");
  });
});