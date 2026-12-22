import type { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
};

export function ProviderDetailSection({ title, children }: Props) {
  return (
    <section className="mt-8 sm:mt-10">
      <h2 className="mb-2 text-[0.6875rem] font-[450] tracking-[-0.015em] text-sk-muted-2">
        {title}
      </h2>
      <div className="rounded-xl border border-sk-border bg-sk-elevated/80 px-4 py-4 sm:px-5 sm:py-5">
        {children}
      </div>
    </section>
  );
}