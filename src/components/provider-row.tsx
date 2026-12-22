import { memo } from "react";
import { Link } from "react-router-dom";
import { displayDomain } from "@/lib/domain";
import { ProviderIcon } from "@/components/provider-icon";
import { ProviderMetaChips } from "@/components/provider-meta-chips";
import { providerTitle } from "@/lib/provider-display";
import type { SandboxProvider } from "@/types/provider";

type Props = {
  provider: SandboxProvider;
  index: number;
};

function ProviderRowComponent({ provider, index }: Props) {
  const title = providerTitle(provider);
  const domain = displayDomain(provider.website);

  return (
    <li className="[content-visibility:auto] [contain-intrinsic-size:auto_6.5rem] border-b border-sk-border last:border-b-0">
      <Link
        to={`/p/${provider.slug}`}
        className="group sk-interactive-focus -mx-2 flex gap-2.5 rounded-lg px-2 py-3 transition-[background-color,border-color] duration-200 hover:bg-sk-elevated/50 active:bg-sk-elevated/70 sm:-mx-2.5 sm:gap-3 sm:px-2.5 sm:py-3.5 md:py-4"
        aria-label={`${title}, ${domain} — view provider`}
      >
        <span
          className="w-7 shrink-0 pt-1 text-right font-mono text-[0.75rem] leading-none tabular-nums tracking-[-0.04em] text-sk-muted-2 sm:w-8 sm:pt-1.5 sm:text-[0.8125rem]"
          aria-hidden
        >
          {index + 1}
        </span>

        <ProviderIcon provider={provider} />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-[520] leading-snug tracking-[-0.02em] text-sk-fg sm:text-base">
            {title}
          </span>
          <span className="mt-0.5 block truncate font-mono text-[0.6875rem] tracking-[-0.03em] text-sk-muted-2 sm:text-[0.75rem]">
            {domain}
          </span>
          <ProviderMetaChips provider={provider} />
        </span>

        <span
          className="shrink-0 self-center pl-1 font-mono text-[1.125rem] leading-none text-sk-muted-2 transition-[color,transform] duration-200 group-hover:translate-x-px group-hover:text-sk-muted sm:text-xl"
          aria-hidden
        >
          ›
        </span>
      </Link>
    </li>
  );
}

export const ProviderRow = memo(ProviderRowComponent);