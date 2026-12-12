import {
  DashboardLoansSkeleton,
  DashboardStatsSkeleton,
  LenderDashboardShell,
} from "@/features/dashboard/components/lender-dashboard-shell";

export default function Loading() {
  return <LenderDashboardShell loans={<DashboardLoansSkeleton />} stats={<DashboardStatsSkeleton />} />;
}
