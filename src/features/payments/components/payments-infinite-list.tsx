"use client";

import { ListLoadError } from "@/components/ui/list-load-error";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import type { PageInfo, PaymentRow } from "@/server/services/lending-service";
import { InfiniteScrollStatus } from "@/components/ui/infinite-scroll-status";
import { infiniteQueryKeys } from "@/lib/infinite-query-keys";
import { PaymentsTable } from "./payments-table";
import { useServerPage } from "@/lib/use-server-page";

type PaymentsPage = { items: PaymentRow[]; pageInfo: PageInfo };

/** Appends payment-history pages and refreshes them after deletion. */
export function PaymentsInfiniteList({ initialPage }: { initialPage: PaymentsPage }) {
  const queryClient = useQueryClient();
  const queryKey = infiniteQueryKeys.payments();
  const result = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchPaymentsPage(pageParam, signal),
    initialData: { pages: [initialPage], pageParams: [1] },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.page < lastPage.pageInfo.totalPages
        ? lastPage.pageInfo.page + 1
        : undefined,
  });
  useServerPage(queryKey, initialPage);
  const payments = useMemo(
    () => Array.from(new Map(
      (result.data?.pages.flatMap((page) => page.items) ?? []).map((payment) => [payment.id, payment]),
    ).values()),
    [result.data],
  );
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = result;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <>
      <PaymentsTable
        onDeleted={() => queryClient.invalidateQueries({ queryKey })}
        payments={payments}
      />
      {result.isError ? (
        <ListLoadError message="Payments could not be loaded." onRetry={() => void (result.isFetchNextPageError ? result.fetchNextPage() : result.refetch())} />
      ) : null}
      <InfiniteScrollStatus hasMore={Boolean(result.hasNextPage)} isLoading={result.isFetchingNextPage} itemCount={payments.length} loadMore={loadMore} noMoreLabel="No more payments" paused={result.isError} />
    </>
  );
}

/** Fetches an abortable payment-history page. */
async function fetchPaymentsPage(page: number, signal: AbortSignal) {
  const response = await fetch(`/api/payments?page=${page}`, { signal });
  if (!response.ok) throw new Error("Payments request failed.");
  return response.json() as Promise<PaymentsPage>;
}
