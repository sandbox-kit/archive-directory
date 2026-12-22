import { Link, useLoaderData } from "react-router-dom";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProviderDetailDiscovery } from "@/components/provider-detail-discovery";
import { ProviderDetailDocs } from "@/components/provider-detail-docs";
import { ProviderDetailFunding } from "@/components/provider-detail-funding";
import { ProviderDetailHero } from "@/components/provider-detail-hero";
import { ProviderDetailMeta } from "@/components/provider-detail-meta";
import { ProviderDetailPricing } from "@/components/provider-detail-pricing";
import { ProviderDetailSection } from "@/components/provider-detail-section";
import { ProviderDetailServices } from "@/components/provider-detail-services";
import type { ProviderDetailLoaderData } from "@/routes/provider-detail.loader";

export function ProviderDetailPage() {
  const { provider, companyProfile } =
    useLoaderData() as ProviderDetailLoaderData;

  const showInventoryFallback =
    !companyProfile?.company_description?.trim() && provider.category_guess;

  return (
    <div className="flex min-h-screen flex-col bg-sk-bg pt-14 md:pt-[60px]">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-lg bg-sk-fg px-4 py-2 text-sm font-medium text-sk-bg focus:outline-none focus-visible:not-sr-only focus-visible:absolute focus-visible:left-4 focus-visible:top-4 focus-visible:z-[60] focus-visible:ring-2 focus-visible:ring-sk-fg/40"
      >
        Skip to main content
      </a>

      <SiteHeader />

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-[max(5rem,env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-12 md:pt-14">
        <nav className="mb-6 animate-hero-rise" style={{ animationDelay: "0ms" }}>
          <Link
            to="/"
            className="sk-interactive-focus inline-flex items-center gap-1.5 text-[0.8125rem] font-[450] tracking-[-0.02em] text-sk-muted transition hover:text-sk-fg"
          >
            ← Directory
          </Link>
        </nav>

        <main id="main-content" tabIndex={-1} className="outline-none">
          <ProviderDetailHero
            provider={provider}
            companyProfile={companyProfile}
          />

          {showInventoryFallback ? (
            <ProviderDetailSection title="Category">
              <p className="text-[0.9375rem] font-[450] leading-relaxed tracking-[-0.01em] text-sk-muted">
                {provider.category_guess}
              </p>
            </ProviderDetailSection>
          ) : null}

          {companyProfile ? (
            <>
              <ProviderDetailServices companyProfile={companyProfile} />
              <ProviderDetailPricing companyProfile={companyProfile} />
            </>
          ) : (
            <div
              role="status"
              className="mt-8 rounded-xl border border-dashed border-sk-border py-12 text-center text-[0.875rem] font-[450] text-sk-muted"
            >
              Detailed company profile is not available yet for this provider.
            </div>
          )}

          <ProviderDetailFunding
            provider={provider}
            companyProfile={companyProfile}
          />
          <ProviderDetailDocs provider={provider} />
          <ProviderDetailDiscovery provider={provider} />
          <ProviderDetailMeta
            provider={provider}
            companyProfile={companyProfile}
          />
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}