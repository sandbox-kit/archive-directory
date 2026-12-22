import type { SandboxProvider } from "@/schemas/provider";

export function findProviderBySlug(
  providers: SandboxProvider[],
  rawSlug: string,
): SandboxProvider | undefined {
  const slug = rawSlug.trim().toLowerCase();
  return providers.find((p) => p.slug.toLowerCase() === slug);
}