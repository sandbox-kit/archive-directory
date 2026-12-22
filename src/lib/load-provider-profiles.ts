import {
  providerCompanyProfilesMapSchema,
  type ProviderCompanyProfilesMap,
} from "@/schemas/provider-company-profile";

export const PROFILES_URL = "/provider-company-profiles.json";

export async function loadProviderCompanyProfiles(
  signal?: AbortSignal,
): Promise<ProviderCompanyProfilesMap> {
  const res = await fetch(PROFILES_URL, { signal });
  if (res.status === 404) {
    return {};
  }
  if (!res.ok) {
    throw new Error(`Failed to load company profiles (${res.status})`);
  }
  const json: unknown = await res.json();
  const parsed = providerCompanyProfilesMapSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Company profiles failed validation");
  }
  return parsed.data;
}