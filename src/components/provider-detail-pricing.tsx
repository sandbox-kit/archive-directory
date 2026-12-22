import { ProviderDetailSection } from "@/components/provider-detail-section";
import { TagChip } from "@/components/tag-chip";
import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";

type Props = { companyProfile: ProviderCompanyProfile };

export function ProviderDetailPricing({ companyProfile }: Props) {
  const pricing = companyProfile.pricing;
  if (!pricing?.summary?.trim()) return null;

  const tiers = pricing.tiers ?? [];

  return (
    <ProviderDetailSection title="Pricing">
      <p className="text-[0.9375rem] font-[450] leading-relaxed tracking-[-0.01em] text-sk-muted">
        {pricing.summary}
      </p>
      {pricing.billing_models && pricing.billing_models.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1" aria-label="Billing models">
          {pricing.billing_models.map((m) => (
            <li key={m}>
              <TagChip label={m} />
            </li>
          ))}
        </ul>
      ) : null}
      {tiers.length > 0 ? (
        <ul className="mt-4 divide-y divide-sk-border rounded-lg border border-sk-border">
          {tiers.map((tier) => (
            <li
              key={tier.name}
              className="flex flex-col gap-0.5 px-3 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:px-4"
            >
              <div>
                <span className="text-[0.875rem] font-[520] tracking-[-0.02em] text-sk-fg">
                  {tier.name}
                </span>
                {tier.notes?.trim() ? (
                  <p className="mt-0.5 text-[0.8125rem] font-[450] leading-relaxed text-sk-muted-2">
                    {tier.notes}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 font-mono text-[0.8125rem] tabular-nums tracking-[-0.03em] text-sk-fg">
                {tier.fee_display}
                {pricing.currency && !tier.fee_display.includes(pricing.currency)
                  ? ` ${pricing.currency}`
                  : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </ProviderDetailSection>
  );
}