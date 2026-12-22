import { loadProviders } from "@/lib/load-providers";
import { loadProviderCompanyProfiles } from "@/lib/load-provider-profiles";
import { findProviderBySlug } from "@/lib/find-provider-by-slug";
import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";
import type { SandboxProvider } from "@/schemas/provider";

export type ProviderDetailLoaderData = {
  provider: SandboxProvider;
  companyProfile: ProviderCompanyProfile | null;
};

export async function providerDetailLoader({
  params,
  request,
}: {
  params: { slug?: string };
  request: Request;
}): Promise<ProviderDetailLoaderData> {
  const slug = params.slug?.trim();
  if (!slug) {
    throw new Response("Provider not found", { status: 404 });
  }

  const signal = request.signal;
  const [providers, profiles] = await Promise.all([
    loadProviders(signal),
    loadProviderCompanyProfiles(signal),
  ]);

  const provider = findProviderBySlug(providers, slug);
  if (!provider) {
    throw new Response("Provider not found", { status: 404 });
  }

  const companyProfile =
    profiles[provider.slug] ?? profiles[slug.toLowerCase()] ?? null;

  return { provider, companyProfile };
}