import type { ReactNode } from "react";
import Link from "next/link";
import { ListSkeleton } from "@/components/ui/section-skeletons";

/**
 * Payments-by-day page layout, shared by the page and its route placeholder so
 * the placeholder has the same shape and nothing moves when the page arrives.
 */
export function DailyCollectionsPageShell({ children }: { children: ReactNode }) {
  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Payments by day</h1>
        </div>
        <Link
          className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-[#cfd8e3] px-3 py-2 text-sm font-medium text-[#2d3745] transition hover:bg-[#f8fafc] sm:px-4"
          href="/dashboard/lender"
        >
          Back to dashboard
        </Link>
      </div>

      {children}
    </div>
  );
}

export function DailyCollectionsSkeleton() {
  return <ListSkeleton label="Loading collections…" title="Collection details" />;
}
