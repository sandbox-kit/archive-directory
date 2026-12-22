import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { providerCompanyProfilesMapSchema } from "@/schemas/provider-company-profile";

const repoRoot = join(import.meta.dirname, "..", "..");

describe("provider-company-profiles.json", () => {
  it("parses public/provider-company-profiles.json", () => {
    const raw = readFileSync(
      join(repoRoot, "public", "provider-company-profiles.json"),
      "utf8",
    );
    const parsed = providerCompanyProfilesMapSchema.safeParse(
      JSON.parse(raw) as unknown,
    );
    expect(parsed.success).toBe(true);
  });
});