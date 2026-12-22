import type { ProviderCompanyProfile } from "@/schemas/provider-company-profile";
import type { SandboxProvider } from "@/schemas/provider";

type Props = {
  provider: SandboxProvider;
  companyProfile: ProviderCompanyProfile | null;
};

/** Provenance and capability flags are hidden until we surface them with better UX. */
const SHOW_META_IN_UI = false;

export function ProviderDetailMeta({ provider, companyProfile }: Props) {
  if (!SHOW_META_IN_UI) return null;

  const parts: string[] = [];

  if (companyProfile?.product_active === false) {
    parts.push("Product may be inactive or deprecated per latest extraction.");
  }
  if (companyProfile?.agent_sandboxes) {
    parts.push("Offers AI agent sandboxes");
  }
  if (companyProfile?.ci_runners) {
    parts.push("Offers hosted CI runners");
  }
  if (provider.last_verified_at) {
    const d = new Date(provider.last_verified_at);
    if (!Number.isNaN(d.getTime())) {
      parts.push(
        `Inventory verified ${d.toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}`,
      );
    }
  }
  if (companyProfile?.extracted_at) {
    const d = new Date(companyProfile.extracted_at);
    if (!Number.isNaN(d.getTime())) {
      const via =
        companyProfile.source === "inventory"
          ? "from inventory"
          : "via Firecrawl";
      parts.push(
        `Profile ${via} ${d.toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}`,
      );
    }
  }

  if (parts.length === 0 && !companyProfile?.firecrawl_error) return null;

  return (
    <footer className="mt-10 rounded-xl border border-dashed border-sk-border px-4 py-4 text-center">
      {parts.length > 0 ? (
        <p className="text-[0.8125rem] font-[450] leading-relaxed tracking-[-0.01em] text-sk-muted-2">
          {parts.join(" · ")}
        </p>
      ) : null}
      {companyProfile?.firecrawl_error ? (
        <p className="mt-2 text-[0.75rem] font-mono text-sk-muted-2">
          Enrichment note: {companyProfile.firecrawl_error}
        </p>
      ) : null}
    </footer>
  );
}