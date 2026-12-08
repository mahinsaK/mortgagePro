"use client";

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Download, LoaderCircle } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type {
  DailyCollectionCollector,
  PageInfo,
  PaymentRow,
} from "@/server/services/lending-service";
import { DailyCollectionsDateFilter } from "@/features/payments/components/daily-collections-date-filter";
import { DeletePaymentButton } from "@/features/payments/components/delete-payment-button";
import { SwipeHint, SwipeRow } from "@/components/ui/swipe-row";
import { InfiniteScrollStatus } from "@/components/ui/infinite-scroll-status";
import { LocalTimestamp } from "@/components/ui/local-timestamp";
import { infiniteQueryKeys } from "@/lib/infinite-query-keys";
import { useServerPage } from "@/lib/use-server-page";
import { Select } from "@/components/ui/select";
import { RecordAvatar } from "@/components/ui/record-list";

type DailyPaymentsPage = {
  items: PaymentRow[];
  pageInfo: PageInfo;
};

/** Displays filterable daily payments and incrementally loads further pages. */
export function DailyCollectionsTable({
  collectors,
  initialPage,
  selectedDate,
}: {
  collectors: DailyCollectionCollector[];
  initialPage: DailyPaymentsPage;
  selectedDate: string;
}) {
  const [collectorId, setCollectorId] = useState("");
  const queryClient = useQueryClient();
  const queryKey = infiniteQueryKeys.dailyCollections(selectedDate, collectorId);
  const result = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      fetchDailyPayments({
        collectorId,
        date: selectedDate,
        page: pageParam,
        signal,
      }),
    initialData: collectorId
      ? undefined
      : { pages: [initialPage], pageParams: [1] },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.page < lastPage.pageInfo.totalPages
        ? lastPage.pageInfo.page + 1
        : undefined,
  });
  useServerPage(queryKey, initialPage, !collectorId);
  const payments = useMemo(
    () => uniquePayments(result.data?.pages.flatMap((page) => page.items) ?? []),
    [result.data],
  );
  const total = result.data?.pages[0]?.pageInfo.total ?? 0;
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = result;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  const selectedCollector = collectors.find(
    (collector) => collector.id === collectorId,
  );

  return (
    <section className="portal-card overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dfe5ec] px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold">Collection details</h2>
          <p className="mt-1 text-sm text-[#657386]">
            {result.isPending
              ? "Loading collections…"
              : `Showing ${payments.length} of ${total} payments`}
          </p>
        </div>
        <div className="grid w-full items-end gap-3 xl:w-auto xl:grid-cols-[auto_auto_auto]">
          <DailyCollectionsDateFilter selectedDate={selectedDate} />
          <Select
            className="flex-1 sm:min-w-48 sm:flex-none"
            label="Collector"
            onValueChange={setCollectorId}
            options={[
              { value: "", label: "All collectors" },
              ...collectors.map((collector) => ({ value: collector.id, label: collector.name })),
            ]}
            value={collectorId}
          />
          <DailyCollectionsExportLink
            collectorId={collectorId}
            collectorName={selectedCollector?.name}
            disabled={total === 0}
            selectedDate={selectedDate}
          />
        </div>
      </div>

      {result.isPending ? (
        <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#657386]" role="status">
          <LoaderCircle aria-hidden="true" className="animate-spin text-[#2563eb]" size={18} />
          Loading collections…
        </div>
      ) : result.isError ? (
        <div className="p-5 text-sm text-[#b91c1c]" role="alert">
          <p>Daily collections could not be loaded.</p>
          <button
            className="mt-3 font-semibold underline underline-offset-4"
            onClick={() => void result.refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : (
        <PaymentsRows
          onDeleted={() => queryClient.invalidateQueries({ queryKey })}
          payments={payments}
        />
      )}

      {!result.isPending && !result.isError ? (
        <InfiniteScrollStatus
          hasMore={Boolean(result.hasNextPage)}
          isLoading={result.isFetchingNextPage}
          itemCount={payments.length}
          loadMore={loadMore}
          noMoreLabel="No more payments"
        />
      ) : null}
    </section>
  );
}

/** Renders the responsive desktop and mobile payment rows. */
function PaymentsRows({
  onDeleted,
  payments,
}: {
  onDeleted: () => void | Promise<void>;
  payments: PaymentRow[];
}) {
  return (
    <>
      <div className="divide-y divide-[#eef2f6] xl:hidden">
        {payments.length > 0 ? <SwipeHint>Swipe a row left, or tap ⋯, to delete.</SwipeHint> : null}
        {payments.map((payment) => (
          <SwipeRow actions={<DeletePaymentButton onDeleted={onDeleted} paymentId={payment.id} />} key={payment.id} label={`Actions for payment from ${payment.borrowerName}`}>
            <article className="record-list-mobile py-4 pl-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <RecordAvatar name={payment.borrowerName} />
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{payment.borrowerName}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--mp-muted)]">Collected by {payment.collectorName}</p>
                  </div>
                </div>
                <p className="shrink-0 font-semibold tabular-nums">{payment.amount}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--mp-muted)]">
                <span className="record-method">{payment.method}</span>
                <LocalTimestamp timeOnly value={payment.recordedAt} />
              </div>
            </article>
          </SwipeRow>
        ))}
        {payments.length === 0 ? (
          <p className="p-5 text-sm text-[#657386]">
            No collections found for this filter.
          </p>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="hidden w-full min-w-[680px] border-collapse text-left text-sm xl:table">
          <thead className="record-list-head">
            <tr>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 text-right font-semibold">Amount</th>
              <th className="px-5 py-3 font-semibold">Method</th>
              <th className="px-5 py-3 font-semibold">Time</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr className="record-list-row" key={payment.id}>
                <td className="w-full max-w-0 px-5 py-4">
                  <div className="flex min-w-40 items-center gap-3">
                    <RecordAvatar name={payment.borrowerName} />
                    <div className="min-w-0">
                      <p className="break-words font-semibold">{payment.borrowerName}</p>
                      <p className="break-words text-xs text-[var(--mp-muted)]">Collected by {payment.collectorName}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums">{payment.amount}</td>
                <td className="px-5 py-4">
                  <span className="record-method">
                    {payment.method}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-[var(--mp-muted)]">
                  <LocalTimestamp timeOnly value={payment.recordedAt} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end">
                    <DeletePaymentButton onDeleted={onDeleted} paymentId={payment.id} />
                  </div>
                </td>
              </tr>
            ))}
            {payments.length === 0 ? (
              <tr className="border-t border-[#eef2f6]">
                <td className="px-5 py-6 text-[#657386]" colSpan={5}>
                  No collections found for this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Builds a server export link for the selected date and collector filter. */
function DailyCollectionsExportLink({
  collectorId,
  collectorName,
  disabled,
  selectedDate,
}: {
  collectorId: string;
  collectorName?: string;
  disabled: boolean;
  selectedDate: string;
}) {
  const params = new URLSearchParams({ end: selectedDate, start: selectedDate });
  if (collectorId) params.set("collector", collectorId);
  const label = collectorName
    ? `Export ${collectorName}'s daily collections`
    : "Export daily collections";
  const className = "flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--mp-action)] text-white transition hover:bg-[var(--mp-action-hover)]";

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={`${className} cursor-not-allowed opacity-40`}
        role="link"
        title={label}
      >
        <Download aria-hidden="true" size={17} />
      </span>
    );
  }

  return (
    <a
      aria-label={label}
      className={className}
      href={`/api/exports/payments?${params}`}
      title={label}
    >
      <Download aria-hidden="true" size={17} />
    </a>
  );
}

/** Fetches an abortable page of daily payments from the protected API. */
async function fetchDailyPayments({
  collectorId,
  date,
  page,
  signal,
}: {
  collectorId: string;
  date: string;
  page: number;
  signal: AbortSignal;
}) {
  const params = new URLSearchParams({ date, page: String(page) });
  if (collectorId) params.set("collector", collectorId);

  const response = await fetch(`/api/payments/daily?${params}`, { signal });
  if (!response.ok) {
    throw new Error("Daily collections request failed.");
  }

  return response.json() as Promise<DailyPaymentsPage>;
}

/** Removes duplicate payments while preserving their first loaded position. */
function uniquePayments(payments: PaymentRow[]) {
  return Array.from(
    new Map(payments.map((payment) => [payment.id, payment])).values(),
  );
}
