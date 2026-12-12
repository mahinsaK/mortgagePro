import type { ReactNode } from "react";
import { CardSkeletons, ListSkeleton } from "@/components/ui/section-skeletons";

/**
 * Dashboard layout, shared by the page and its route placeholder so the
 * placeholder has the same shape and nothing moves when the page arrives.
 */
export function LenderDashboardShell({
  loans,
  setup,
  stats,
}: {
  loans: ReactNode;
  setup?: ReactNode;
  stats: ReactNode;
}) {
  return (
    <div>
      <h1 className="sr-only">Business overview</h1>
      {setup}
      {stats}
      {loans}
    </div>
  );
}

export function DashboardStatsSkeleton() {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <CardSkeletons count={4} label="Loading business totals…" />
    </div>
  );
}

export function DashboardLoansSkeleton() {
  return <ListSkeleton label="Loading recent loans…" title="Loans" />;
}
