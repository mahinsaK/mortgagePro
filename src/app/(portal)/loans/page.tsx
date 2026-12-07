import Link from "next/link";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { isValidDateOnly } from "@/features/notifications/domain/dto";
import { getLoansPageData } from "@/server/services/lending-service";
import type { LoanAttentionFilter } from "@/server/services/lending-service";
import { LoansInfiniteList } from "@/features/loans/components/loans-infinite-list";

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
        <p className="hidden text-sm font-medium text-[#657386] sm:block">Loans</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">Loan records</h1>
      </div>

      {attention && normalizedAsOf ? (
        <div className="mb-5 flex flex-col gap-3 rounded-lg border border-[#fed7aa] bg-[#fff7ed] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#9a3412]">
              {attentionLabel(attention)}
            </p>
            <p className="mt-1 text-sm text-[#7c2d12]">
              Showing unfinished loans with a remaining balance.
            </p>
          </div>
          <Link
            className="shrink-0 text-sm font-semibold text-[#9a3412] underline-offset-4 hover:underline"
            href="/loans"
            scroll={false}
          >
            Clear filter
          </Link>
        </div>
      ) : null}

      <PageSection
        errorTitle="Loans could not load"
        fallback={<ListSkeleton label="Loading loans…" title="Loans list" />}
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
      <div className="border-b border-[#dfe5ec] px-5 py-4">
        <h2 className="text-lg font-semibold">Loans list</h2>
      </div>
      <LoansInfiniteList
        asOf={attention ? asOf : undefined}
        attention={asOf ? attention : undefined}
        initialPage={{ items: loans, pageInfo }}
      />
    </section>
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

/** Returns the human-readable heading for a loan attention filter. */
function attentionLabel(attention: LoanAttentionFilter) {
  if (attention === "overdue") {
    return "Overdue loans";
  }

  if (attention === "ending-today") {
    return "Loans ending today";
  }

  return "Loans ending within 7 days";
}
