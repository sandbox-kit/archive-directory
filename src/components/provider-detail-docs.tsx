import { ProviderDetailSection } from "@/components/provider-detail-section";
import type { SandboxProvider } from "@/schemas/provider";
import { displayDomain } from "@/lib/domain";

type Props = {
  provider: SandboxProvider;
};

export function ProviderDetailDocs({ provider }: Props) {
  const docs = provider.docs ?? [];
  const profileUrl = provider.profile?.startsWith("http")
    ? provider.profile.replace(/\/$/, "")
    : null;

  const seen = new Set<string>();
  const rows: Array<{ description: string; link: string }> = [];

  for (const d of docs) {
    const link = d.link.trim();
    if (!link || seen.has(link)) continue;
    seen.add(link);
    rows.push({
      description: d.description ?? "Link",
      link,
    });
  }

  if (profileUrl && !seen.has(profileUrl)) {
    rows.push({
      description: "Third-party sandbox profile",
      link: profileUrl,
    });
  }

  if (rows.length === 0) return null;

  return (
    <ProviderDetailSection title="Documentation & links">
      <ul className="divide-y divide-sk-border">
        {rows.map((row) => (
          <li key={row.link}>
            <a
              href={row.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-0.5 py-3 text-left transition first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-[0.875rem] font-[520] tracking-[-0.02em] text-sk-fg group-hover:underline">
                {row.description}
              </span>
              <span className="font-mono text-[0.6875rem] tracking-[-0.03em] text-sk-muted-2 sm:max-w-[50%] sm:truncate sm:text-right">
                {displayDomain(row.link)}
                <span className="ml-1 text-sk-muted-2 group-hover:text-sk-fg" aria-hidden>
                  ↗
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </ProviderDetailSection>
  );
}