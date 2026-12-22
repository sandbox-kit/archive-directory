import { formatTagLabel } from "@/lib/format-tag-label";

type Props = {
  label: string;
  className?: string;
};

const baseClass =
  "inline-flex max-w-full truncate rounded-[5px] border border-sk-border bg-sk-bg/70 px-2 py-0.5 font-mono text-[0.625rem] font-medium uppercase leading-none tracking-[0.03em] text-sk-muted shadow-[inset_0_1px_0_0_rgb(245_245_238/0.05)] sm:text-[0.6875rem] sm:px-2 sm:py-[0.3rem]";

export function TagChip({ label, className }: Props) {
  const formatted = formatTagLabel(label);
  if (!formatted) return null;

  return (
    <span className={className ? `${baseClass} ${className}` : baseClass}>
      {formatted}
    </span>
  );
}