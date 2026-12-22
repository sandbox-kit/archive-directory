import { ProviderDetailSection } from "@/components/provider-detail-section";
import { TagChip } from "@/components/tag-chip";
import type { SandboxProvider } from "@/schemas/provider";

type Props = { provider: SandboxProvider };

/** Discovery provenance is hidden until we surface it with better UX. */
const SHOW_DISCOVERY_IN_UI = false;

export function ProviderDetailDiscovery({ provider }: Props) {
  if (!SHOW_DISCOVERY_IN_UI) return null;
  const items = provider.discovery ?? [];
  if (items.length === 0) return null;

  return (
    <ProviderDetailSection title="Discovered via">
      <ul className="flex flex-wrap gap-1.5">
        {items.map((label) => (
          <li key={label}>
            <TagChip label={label} />
          </li>
        ))}
      </ul>
    </ProviderDetailSection>
  );
}