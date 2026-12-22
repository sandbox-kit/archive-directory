import { ProviderDetailSection } from "@/components/provider-detail-section";
import { TagChip } from "@/components/tag-chip";
import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";

type Props = { companyProfile: ProviderCompanyProfile };

export function ProviderDetailServices({ companyProfile }: Props) {
  const services = companyProfile.services ?? [];
  if (services.length === 0) return null;

  return (
    <ProviderDetailSection title="Products & services">
      <ul className="flex flex-col gap-4">
        {services.map((svc) => (
          <li
            key={svc.name}
            className="rounded-lg border border-sk-border bg-sk-bg/50 px-3 py-3 sm:px-4 sm:py-4"
          >
            <h3 className="text-[0.9375rem] font-[520] tracking-[-0.02em] text-sk-fg">
              {svc.name}
            </h3>
            <p className="mt-1.5 text-[0.875rem] font-[450] leading-relaxed tracking-[-0.01em] text-sk-muted">
              {svc.description}
            </p>
            {svc.isolation_summary?.trim() ? (
              <p className="mt-2 text-[0.8125rem] font-[450] leading-relaxed text-sk-muted-2">
                <span className="font-mono text-[0.6875rem] uppercase tracking-[-0.03em] text-sk-muted-2">
                  Isolation{" "}
                </span>
                {svc.isolation_summary}
              </p>
            ) : null}
            {svc.categories.length > 0 ? (
              <ul className="mt-2.5 flex flex-wrap gap-1" aria-label="Categories">
                {svc.categories.map((c) => (
                  <li key={c}>
                    <TagChip label={c} />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </ProviderDetailSection>
  );
}