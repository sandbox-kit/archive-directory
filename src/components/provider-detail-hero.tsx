import type { SandboxProvider } from "@/schemas/provider";
import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";
import { ProviderIcon } from "@/components/provider-icon";
import { ProviderMetaChips } from "@/components/provider-meta-chips";
import { displayDomain } from "@/lib/domain";
import { providerTitle } from "@/lib/provider-display";
import { primaryProviderDocumentation } from "@/schemas/provider-docs";

type Props = {
  provider: SandboxProvider;
  companyProfile: ProviderCompanyProfile | null;
};

export function ProviderDetailHero({ provider, companyProfile }: Props) {
  const title = providerTitle(provider);
  const domain = displayDomain(provider.website);
  const tagline =
    companyProfile?.company_description?.trim() || undefined;
  const docsUrl = primaryProviderDocumentation(
    provider.docs,
    companyProfile?.docs_url,
  )?.link;

  return (
    <header
      className="animate-hero-rise"
      style={{ animationDelay: "0ms" }}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <ProviderIcon provider={provider} size="hero" />
        <div className="min-w-0 flex-1">
          <h1 className="text-[clamp(1.75rem,5vw,2.75rem)] font-[560] leading-[1.08] tracking-[-0.045em] text-balance text-sk-fg [font-variation-settings:'wght'_560]">
            {title}
          </h1>
          {tagline ? (
            <p className="mt-2 text-[0.9375rem] font-[450] leading-relaxed tracking-[-0.02em] text-pretty text-sk-muted">
              {tagline}
            </p>
          ) : null}
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.03em] text-sk-muted-2">
            {domain}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={provider.website}
              target="_blank"
              rel="noopener noreferrer"
              className="sk-interactive-focus inline-flex items-center gap-1.5 rounded-lg border border-sk-border bg-sk-elevated px-4 py-2.5 text-sm font-medium text-sk-fg transition hover:border-sk-muted/40 hover:bg-sk-accent"
            >
              Visit website
              <span aria-hidden>↗</span>
            </a>
            {docsUrl ? (
              <a
                href={docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sk-interactive-focus inline-flex items-center gap-1.5 rounded-lg border border-sk-border bg-sk-bg/60 px-4 py-2.5 text-sm font-medium text-sk-muted transition hover:border-sk-muted/40 hover:text-sk-fg"
              >
                Documentation
                <span aria-hidden>↗</span>
              </a>
            ) : null}
          </div>
          <div className="mt-4">
            <ProviderMetaChips provider={provider} />
          </div>
        </div>
      </div>
    </header>
  );
}