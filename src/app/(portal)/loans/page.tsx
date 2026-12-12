import type { Metadata } from "next";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { isValidDateOnly } from "@/features/notifications/domain/dto";
import { getLoansPageData } from "@/server/services/lending-service";
import type { LoanAttentionFilter } from "@/server/services/lending-service";
import { LoansInfiniteList } from "@/features/loans/components/loans-infinite-list";
import { LoansPageShell } from "@/features/loans/components/loans-page-shell";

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
    <LoansPageShell
      current={normalizedAsOf ? attention : undefined}
      showAttentionNote={Boolean(attention && normalizedAsOf)}
    >
      <PageSection
        errorTitle="Loans could not load"
        fallback={<ListSkeleton label="Loading loans…" />}
        key={`${attention ?? "all"}:${normalizedAsOf ?? ""}`}
      >
        <LoansSection asOf={normalizedAsOf} attention={attention} />
      </PageSection>
    </LoansPageShell>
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

/** Accepts only supported loan attention filters from the URL. */
function normalizeAttention(value: string | undefined): LoanAttentionFilter | undefined {
  return value === "overdue" ||
    value === "ending-today" ||
    value === "ending-soon"
    ? value
    : undefined;
}
