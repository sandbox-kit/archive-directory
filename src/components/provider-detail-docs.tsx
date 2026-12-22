import { ProviderDetailSection } from "@/components/provider-detail-section";
import type { SandboxProvider } from "@/schemas/provider";
import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";
import { displayDomain } from "@/lib/domain";
import { primaryProviderDocumentation } from "@/schemas/provider-docs";

type Props = {
  provider: SandboxProvider;
  companyProfile: ProviderCompanyProfile | null;
};

export function ProviderDetailDocs({ provider, companyProfile }: Props) {
  const primary = primaryProviderDocumentation(
    provider.docs,
    companyProfile?.docs_url,
  );
  if (!primary) return null;

  return (
    <ProviderDetailSection title="Documentation">
      <a
        href={primary.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col gap-0.5 py-1 text-left transition sm:flex-row sm:items-center sm:justify-between"
      >
        <span className="text-[0.875rem] font-[520] tracking-[-0.02em] text-sk-fg group-hover:underline">
          {primary.description}
        </span>
        <span className="font-mono text-[0.6875rem] tracking-[-0.03em] text-sk-muted-2 sm:max-w-[50%] sm:truncate sm:text-right">
          {displayDomain(primary.link)}
          <span className="ml-1 text-sk-muted-2 group-hover:text-sk-fg" aria-hidden>
            ↗
          </span>
        </span>
      </a>
    </ProviderDetailSection>
  );
}