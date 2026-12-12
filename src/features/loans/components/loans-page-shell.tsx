import type { ReactNode } from "react";
import Link from "next/link";
import { colomboToday } from "@/shared/loan-dates";
import type { LoanAttentionFilter } from "@/server/services/lending-service";

/**
 * Loans page layout, shared by the page and its route placeholder so the
 * placeholder has the same shape and nothing moves when the page arrives.
 */
export function LoansPageShell({
  children,
  current,
  showAttentionNote = false,
}: {
  children: ReactNode;
  current?: LoanAttentionFilter;
  showAttentionNote?: boolean;
}) {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Loan records</h1>
      </div>

      <LoanFilters current={current} />

      {showAttentionNote ? (
        <p className="mb-4 text-sm text-[var(--mp-muted)]">Showing unfinished loans with a remaining balance.</p>
      ) : null}

      {children}
    </div>
  );
}

/** Links to the attention views that notifications already open. */
function LoanFilters({ current }: { current?: LoanAttentionFilter }) {
  const today = colomboToday();
  const filters = [
    { label: "All loans", value: undefined },
    { label: "Overdue", value: "overdue" },
    { label: "Ending today", value: "ending-today" },
    { label: "Ending in 7 days", value: "ending-soon" },
  ] as const;

  return (
    <nav aria-label="Loan filters" className="mb-4 flex flex-wrap gap-2">
      {filters.map((filter) => (
        <Link
          aria-current={current === filter.value ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition sm:min-h-9 ${
            current === filter.value
              ? "border-[var(--mp-primary)] bg-[var(--mp-info-bg)] text-[var(--mp-info-text)]"
              : "border-[var(--mp-border)] hover:bg-[var(--mp-row-hover)]"
          }`}
          href={filter.value ? `/loans?attention=${filter.value}&asOf=${today}` : "/loans"}
          key={filter.label}
          scroll={false}
        >
          {filter.label}
        </Link>
      ))}
    </nav>
  );
}
