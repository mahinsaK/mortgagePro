import { cache } from "react";
import { PageSection } from "@/components/ui/page-section";
import { CardSkeletons, ListSkeleton } from "@/components/ui/section-skeletons";
import { getCollectorsPageData } from "@/server/services/lending-service";
import { AddCollectorForm } from "@/features/collectors/components/add-collector-form";
import { CollectorsInfiniteList } from "@/features/collectors/components/collectors-infinite-list";

export const dynamic = "force-dynamic";

// One request, shared by the totals and the list.
const loadCollectors = cache(() => getCollectorsPageData({ page: 1, pageSize: 20 }));

/** Renders the collector page shell; totals and directory load on their own. */
export default function CollectorsPage() {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <p className="hidden text-sm font-medium text-[#657386] sm:block">Collectors</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">Collector profiles</h1>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:mb-6 lg:grid-cols-4">
        <PageSection
          errorClassName="col-span-2 lg:col-span-3"
          errorTitle="Collector totals could not load"
          fallback={<CardSkeletons count={3} label="Loading collector totals…" />}
        >
          <CollectorTotals />
        </PageSection>
        {/* The fourth card. */}
        <AddCollectorForm />
      </div>

      <PageSection
        errorTitle="Collectors could not load"
        fallback={<ListSkeleton label="Loading collectors…" title="Collectors list" />}
      >
        <CollectorsSection />
      </PageSection>
    </div>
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
      <div className="border-b border-[#dfe5ec] px-5 py-4">
        <h2 className="text-lg font-semibold">Collectors list</h2>
      </div>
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
