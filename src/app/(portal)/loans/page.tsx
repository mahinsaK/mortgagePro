import type { Metadata } from "next";
import Link from "next/link";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { colomboToday } from "@/shared/loan-dates";
import { isValidDateOnly } from "@/features/notifications/domain/dto";
import { getLoansPageData } from "@/server/services/lending-service";
import type { LoanAttentionFilter } from "@/server/services/lending-service";
import { LoansInfiniteList } from "@/features/loans/components/loans-infinite-list";

export const metadata: Metadata = { title: "Loans | MortgagePro" };

export const dynamic = "force-dynamic";

/** Renders the loan page shell; the filtered list loads on its own. */
export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ asOf?: string; attention?: string; page?: string }>;
}) {
  const { asOf, attention: requestedAttention } = await searchParams;
  const attention = normalizeAttention(requestedAttention);
  const normalizedAsOf = asOf && isValidDateOnly(asOf) ? asOf : undefined;
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Loan records</h1>
      </div>

      <LoanFilters current={normalizedAsOf ? attention : undefined} />

      {attention && normalizedAsOf ? (
        <p className="mb-4 text-sm text-[var(--mp-muted)]">Showing unfinished loans with a remaining balance.</p>
      ) : null}

      <PageSection
        errorTitle="Loans could not load"
        fallback={<ListSkeleton label="Loading loans…" />}
        key={`${attention ?? "all"}:${normalizedAsOf ?? ""}`}
      >
        <LoansSection asOf={normalizedAsOf} attention={attention} />
      </PageSection>
    </div>
  );
}

async function LoansSection({ asOf, attention }: { asOf?: string; attention?: LoanAttentionFilter }) {
  const { loans, pageInfo } = await getLoansPageData({ asOf, attention, page: 1, pageSize: 20 });

  return (
    <section className="portal-card overflow-hidden">
      <h2 className="sr-only">Loans list</h2>
      <LoansInfiniteList
        asOf={attention ? asOf : undefined}
        attention={asOf ? attention : undefined}
        initialPage={{ items: loans, pageInfo }}
      />
    </section>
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

/** Accepts only supported loan attention filters from the URL. */
function normalizeAttention(value: string | undefined): LoanAttentionFilter | undefined {
  return value === "overdue" ||
    value === "ending-today" ||
    value === "ending-soon"
    ? value
    : undefined;
}
