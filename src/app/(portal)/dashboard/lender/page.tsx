import { Suspense } from "react";
import { getLenderDashboardLoansData, getLenderDashboardStatsData } from "@/features/dashboard/server/dashboard-service";
import { DashboardDateTime } from "@/features/dashboard/components/dashboard-date-time";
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
      <div className="mb-4 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="hidden text-sm font-medium text-[#657386] sm:block">Dashboard</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">
            Business overview
          </h1>
        </div>
        <DashboardDateTime initialIso={now.toISOString()} />
      </div>

      <Suspense fallback={<DashboardSectionLoading label="Loading business totals…" />}>
        <DashboardStatsSection today={today} />
      </Suspense>

      <Suspense fallback={<DashboardSectionLoading label="Loading recent loans…" />}>
        <DashboardLoansSection query={q ?? ""} />
      </Suspense>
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

function DashboardSectionLoading({ label }: { label: string }) {
  return (
    <div aria-live="polite" className="mb-6 rounded-xl border border-[#dfe5ec] bg-white p-5" role="status">
      <span className="text-sm font-medium text-[#657386]">{label}</span>
      <div aria-hidden="true" className="mt-4 grid animate-pulse gap-3 sm:grid-cols-4 motion-reduce:animate-none">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="h-20 rounded-lg bg-[#eef2f6]" key={index} />
        ))}
      </div>
    </div>
  );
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
