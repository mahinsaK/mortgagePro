import { SetupChecklist } from "@/features/dashboard/components/setup-checklist";
import { getSetupProgress } from "@/features/dashboard/server/setup-progress-service";
import type { Metadata } from "next";
import { colomboToday } from "@/shared/loan-dates";
import { PageSection } from "@/components/ui/page-section";
import { getLenderDashboardLoansData, getLenderDashboardStatsData } from "@/features/dashboard/server/dashboard-service";
import { LenderDashboardLoansPanel } from "@/features/dashboard/components/lender-dashboard-loans-panel";
import { LenderDashboardStats } from "@/features/dashboard/components/lender-dashboard-stats";
import {
  DashboardLoansSkeleton,
  DashboardStatsSkeleton,
  LenderDashboardShell,
} from "@/features/dashboard/components/lender-dashboard-shell";

export const metadata: Metadata = { title: "Dashboard | MortgagePro" };

export const dynamic = "force-dynamic";

/** Renders dashboard totals and the first searchable loan page. */
export default async function LenderDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { q } = await searchParams;
  const today = colomboToday();

  return (
    <LenderDashboardShell
      loans={
        <PageSection errorTitle="Recent loans could not load" fallback={<DashboardLoansSkeleton />}>
          <DashboardLoansSection query={q ?? ""} />
        </PageSection>
      }
      setup={
        // No placeholder: most accounts have finished setup and show nothing here.
        <PageSection errorTitle="Setup progress could not load" errorClassName="mb-6" fallback={null}>
          <SetupSection />
        </PageSection>
      }
      stats={
        <PageSection
          errorClassName="mb-6"
          errorTitle="Business totals could not load"
          fallback={<DashboardStatsSkeleton />}
        >
          <DashboardStatsSection today={today} />
        </PageSection>
      }
    />
  );
}

async function SetupSection() {
  const progress = await getSetupProgress();
  return progress ? <SetupChecklist progress={progress} /> : null;
}

async function DashboardStatsSection({ today }: { today: string }) {
  const stats = await getLenderDashboardStatsData();
  return <LenderDashboardStats stats={stats} today={today} />;
}

async function DashboardLoansSection({ query }: { query: string }) {
  const dashboard = await getLenderDashboardLoansData({ page: 1, query });
  return <LenderDashboardLoansPanel initialPage={{ items: dashboard.loans, pageInfo: dashboard.pageInfo }} initialQuery={query} />;
}
