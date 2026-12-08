import type { Metadata } from "next";
import Link from "next/link";
import { colomboToday } from "@/shared/loan-dates";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { DailyCollectionsDateFilter } from "@/features/payments/components/daily-collections-date-filter";
import {
  getDailyCollectionCollectors,
  getDailyCollectionsData,
} from "@/server/services/lending-service";
import { DailyCollectionsTable } from "@/features/payments/components/daily-collections-table";

export const metadata: Metadata = { title: "Daily collections | MortgagePro" };

export const dynamic = "force-dynamic";

/** Renders the daily page shell; the selected day loads on its own. */
export default async function DailyCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const selectedDate = date || colomboToday();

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

      <PageSection
        errorActions={<DailyCollectionsDateFilter selectedDate={selectedDate} />}
        errorTitle="Collections for this day could not load"
        fallback={<ListSkeleton label="Loading collections…" title="Collection details" />}
        key={selectedDate}
      >
        <DailyCollectionsSection selectedDate={selectedDate} />
      </PageSection>
    </div>
  );
}

async function DailyCollectionsSection({ selectedDate }: { selectedDate: string }) {
  const [{ payments, pageInfo }, collectors] = await Promise.all([
    getDailyCollectionsData(selectedDate, { page: 1, pageSize: 20 }),
    getDailyCollectionCollectors(),
  ]);

  return (
    <DailyCollectionsTable
      collectors={collectors}
      initialPage={{ items: payments, pageInfo }}
      selectedDate={selectedDate}
    />
  );
}
