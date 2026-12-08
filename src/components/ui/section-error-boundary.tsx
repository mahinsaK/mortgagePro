"use client";

import { catchError, type ErrorInfo } from "next/error";
import { useTransition, type ReactNode } from "react";

type SectionErrorProps = {
  /** Controls that stay usable when the data fails, such as a date filter. */
  actions?: ReactNode;
  className?: string;
  /** Leave out to hide a failed section whose error another section already shows. */
  title?: string;
};

function SectionError({ actions, className = "", retry, title }: SectionErrorProps & { retry: () => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <section className={`portal-card p-5 ${className}`} role="alert">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-[var(--mp-muted)]">The rest of the page still works. Check your connection, then try again.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <button
          className="min-h-11 rounded-lg border border-[var(--mp-border)] px-4 text-sm font-semibold transition hover:bg-[var(--mp-row-hover)] disabled:cursor-wait disabled:opacity-70"
          disabled={isPending}
          onClick={() => startTransition(() => retry())}
          type="button"
        >
          {isPending ? "Trying again…" : "Try again"}
        </button>
        {actions}
      </div>
    </section>
  );
}

/** Keeps one failed data section from replacing the whole page. */
export const SectionErrorBoundary = catchError((props: SectionErrorProps, { retry }: ErrorInfo) =>
  props.title ? <SectionError {...props} retry={retry} /> : null,
);
