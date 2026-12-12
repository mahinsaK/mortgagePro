import type { Metadata } from "next";
import { colomboToday } from "@/shared/loan-dates";
import { PageSection } from "@/components/ui/page-section";
import { DailyCollectionsDateFilter } from "@/features/payments/components/daily-collections-date-filter";
import {
  getDailyCollectionCollectors,
  getDailyCollectionsData,
} from "@/server/services/lending-service";
import { DailyCollectionsTable } from "@/features/payments/components/daily-collections-table";
import {
  DailyCollectionsPageShell,
  DailyCollectionsSkeleton,
} from "@/features/payments/components/daily-collections-page-shell";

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
    <DailyCollectionsPageShell>
      <PageSection
        errorActions={<DailyCollectionsDateFilter selectedDate={selectedDate} />}
        errorTitle="Collections for this day could not load"
        fallback={<DailyCollectionsSkeleton />}
        key={selectedDate}
      >
        <DailyCollectionsSection selectedDate={selectedDate} />
      </PageSection>
    </DailyCollectionsPageShell>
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
