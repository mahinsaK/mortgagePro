import { PageSection } from "@/components/ui/page-section";
import { CardSkeletons, ListSkeleton } from "@/components/ui/section-skeletons";
import { getLenderDashboardLoansData, getLenderDashboardStatsData } from "@/features/dashboard/server/dashboard-service";
import { LenderDashboardLoansPanel } from "@/features/dashboard/components/lender-dashboard-loans-panel";
import { LenderDashboardStats } from "@/features/dashboard/components/lender-dashboard-stats";

export const dynamic = "force-dynamic";

/** Renders dashboard totals and the first searchable loan page. */
export default async function LenderDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { q } = await searchParams;
  const now = new Date();
  const today = toColomboDateInputValue(now);

  return (
    <div>
      <h1 className="sr-only">Business overview</h1>

      <PageSection
        errorClassName="mb-6"
        errorTitle="Business totals could not load"
        fallback={
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <CardSkeletons count={4} label="Loading business totals…" />
          </div>
        }
      >
        <DashboardStatsSection today={today} />
      </PageSection>

      <PageSection
        errorTitle="Recent loans could not load"
        fallback={<ListSkeleton label="Loading recent loans…" title="Loans" />}
      >
        <DashboardLoansSection query={q ?? ""} />
      </PageSection>
    </div>
  );
}

async function DashboardStatsSection({ today }: { today: string }) {
  const stats = await getLenderDashboardStatsData();
  return <LenderDashboardStats stats={stats} today={today} />;
}

async function DashboardLoansSection({ query }: { query: string }) {
  const dashboard = await getLenderDashboardLoansData({ page: 1, query });
  return <LenderDashboardLoansPanel initialPage={{ items: dashboard.loans, pageInfo: dashboard.pageInfo }} initialQuery={query} />;
}

function toColomboDateInputValue(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Colombo",
    year: "numeric",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${value.year}-${value.month}-${value.day}`;
}
