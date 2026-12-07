import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { getPaymentsPageData } from "@/server/services/lending-service";
import { PaymentsInfiniteList } from "@/features/payments/components/payments-infinite-list";

export const dynamic = "force-dynamic";

/** Renders the payment page shell; the history loads on its own. */
export default function PaymentsPage() {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <p className="hidden text-sm font-medium text-[#657386] sm:block">Payments</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">Payment history</h1>
      </div>

      <PageSection
        errorTitle="Payments could not load"
        fallback={<ListSkeleton label="Loading payments…" title="Payments list" />}
      >
        <PaymentsSection />
      </PageSection>
    </div>
  );
}

async function PaymentsSection() {
  const { payments, pageInfo } = await getPaymentsPageData({ page: 1, pageSize: 20 });

  return (
    <section className="portal-card overflow-hidden">
      <div className="border-b border-[#dfe5ec] px-5 py-4">
        <h2 className="text-lg font-semibold">Payments list</h2>
      </div>
      <PaymentsInfiniteList initialPage={{ items: payments, pageInfo }} />
    </section>
  );
}
