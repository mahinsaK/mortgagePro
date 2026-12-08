import type { Metadata } from "next";
import { DateRangeCsvExport } from "@/components/export/csv-export-button";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { getPaymentsPageData } from "@/server/services/lending-service";
import { PaymentsInfiniteList } from "@/features/payments/components/payments-infinite-list";

export const metadata: Metadata = { title: "Payments | MortgagePro" };

export const dynamic = "force-dynamic";

/** Renders the payment page shell; the history loads on its own. */
export default function PaymentsPage() {
  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Payment history</h1>
        </div>
        <DateRangeCsvExport exportPath="/api/exports/payments" labelled />
      </div>

      <PageSection
        errorTitle="Payments could not load"
        fallback={<ListSkeleton label="Loading payments…" />}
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
      <h2 className="sr-only">Payments list</h2>
      <PaymentsInfiniteList initialPage={{ items: payments, pageInfo }} />
    </section>
  );
}
