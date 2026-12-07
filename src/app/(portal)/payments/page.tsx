import { getPaymentsPageData } from "@/server/services/lending-service";
import { PaymentsInfiniteList } from "@/features/payments/components/payments-infinite-list";

export const dynamic = "force-dynamic";

/** Renders the first payment-history page for client-side infinite loading. */
export default async function PaymentsPage() {
  const { payments, pageInfo } = await getPaymentsPageData({
    page: 1,
    pageSize: 20,
  });

  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <p className="hidden text-sm font-medium text-[#657386] sm:block">Payments</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">Payment history</h1>
      </div>

      <section className="portal-card overflow-hidden">
        <div className="border-b border-[#dfe5ec] px-5 py-4">
          <h2 className="text-lg font-semibold">Payments list</h2>
        </div>
        <PaymentsInfiniteList initialPage={{ items: payments, pageInfo }} />
      </section>
    </div>
  );
}
