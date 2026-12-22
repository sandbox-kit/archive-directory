import { ProviderDetailSection } from "@/components/provider-detail-section";
import {
  FUNDING_ROUND_LABELS,
  type ProviderCompanyProfile,
} from "@/schemas/provider-company-profile";
import type { SandboxProvider } from "@/schemas/provider";

type Props = {
  provider: SandboxProvider;
  companyProfile: ProviderCompanyProfile | null;
};

/** Inventory funding fields are hidden until data quality improves. */
const SHOW_FUNDING_IN_UI = false;

export function ProviderDetailFunding({ provider, companyProfile }: Props) {
  if (!SHOW_FUNDING_IN_UI) return null;
  const funding = companyProfile?.funding;
  const legacy = provider.funding ?? [];
  const hasStructured =
    funding &&
    (funding.round !== "UNKNOWN" ||
      funding.is_bootstrapped ||
      funding.funding_notes?.trim());
  const hasLegacy = legacy.length > 0;

  if (!hasStructured && !hasLegacy) return null;

  return (
    <ProviderDetailSection title="Funding">
      {hasStructured && funding ? (
        <div className="flex flex-col gap-2">
          <p className="text-[0.9375rem] font-[520] tracking-[-0.02em] text-sk-fg">
            {funding.is_bootstrapped
              ? "Bootstrapped"
              : FUNDING_ROUND_LABELS[funding.round]}
          </p>
          {funding.funding_notes?.trim() ? (
            <p className="text-[0.875rem] font-[450] leading-relaxed text-sk-muted">
              {funding.funding_notes}
            </p>
          ) : null}
        </div>
      ) : null}
      {hasLegacy ? (
        <ul
          className={`flex flex-col gap-1.5 ${hasStructured ? "mt-3 border-t border-sk-border pt-3" : ""}`}
        >
          {legacy.map((line) => (
            <li
              key={line}
              className="font-mono text-[0.75rem] leading-relaxed tracking-[-0.02em] text-sk-muted"
            >
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </ProviderDetailSection>
  );
}