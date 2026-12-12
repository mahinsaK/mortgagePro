import type { Metadata } from "next";
import { cache } from "react";
import { PageSection } from "@/components/ui/page-section";
import { CardSkeletons, ListSkeleton } from "@/components/ui/section-skeletons";
import { getCollectorsPageData } from "@/server/services/lending-service";
import { CollectorsPageShell } from "@/features/collectors/components/collectors-page-shell";
import { CollectorsInfiniteList } from "@/features/collectors/components/collectors-infinite-list";

export const metadata: Metadata = { title: "Collectors | MortgagePro" };

export const dynamic = "force-dynamic";

// One request, shared by the totals and the list.
const loadCollectors = cache(() => getCollectorsPageData({ page: 1, pageSize: 20 }));

/** Renders the collector page shell; totals and directory load on their own. */
export default function CollectorsPage() {
  return (
    <CollectorsPageShell
      list={
        <PageSection
          errorTitle="Collectors could not load"
          fallback={<ListSkeleton label="Loading collectors…" />}
        >
          <CollectorsSection />
        </PageSection>
      }
      totals={
        <PageSection
          errorClassName="col-span-2 lg:col-span-3"
          errorTitle="Collector totals could not load"
          fallback={<CardSkeletons count={3} label="Loading collector totals…" />}
        >
          <CollectorTotals />
        </PageSection>
      }
    />
  );
}

async function CollectorTotals() {
  const { summary } = await loadCollectors();

  return (
    <>
      <SummaryCard label="Total collectors" value={String(summary.total)} />
      <SummaryCard label="Active collectors" value={String(summary.active)} />
      <SummaryCard label="Inactive collectors" value={String(summary.inactive)} />
    </>
  );
}

async function CollectorsSection() {
  const { collectors, pageInfo } = await loadCollectors();

  return (
    <section className="portal-card @container overflow-hidden">
      <h2 className="sr-only">Collectors list</h2>
      <CollectorsInfiniteList initialPage={{ items: collectors, pageInfo }} />
    </section>
  );
}

/** Displays one collector summary metric. */
function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="portal-card p-4 lg:p-5">
      <p className="text-xs font-medium leading-tight text-[#657386] sm:text-sm">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight sm:mt-3 sm:text-2xl">{value}</p>
    </article>
  );
}
