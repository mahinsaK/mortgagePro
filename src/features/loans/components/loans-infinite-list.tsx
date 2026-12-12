"use client";

import { ListLoadError } from "@/components/ui/list-load-error";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import type { LoanAttentionFilter, LoanRow, PageInfo } from "@/server/services/lending-service";
import { InfiniteScrollStatus } from "@/components/ui/infinite-scroll-status";
import { infiniteQueryKeys } from "@/lib/infinite-query-keys";
import { LoansTable } from "./loans-table";
import { useServerPage } from "@/lib/use-server-page";

type LoansPage = { items: LoanRow[]; pageInfo: PageInfo };

/** Appends tenant-scoped loan pages as the user approaches the list end. */
export function LoansInfiniteList({
  asOf,
  attention,
  initialPage,
}: {
  asOf?: string;
  attention?: LoanAttentionFilter;
  initialPage: LoansPage;
}) {
  const queryKey = infiniteQueryKeys.loans(attention ?? "", asOf ?? "");
  const result = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchLoansPage({ asOf, attention, page: pageParam, signal }),
    initialData: { pages: [initialPage], pageParams: [1] },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.page < lastPage.pageInfo.totalPages
        ? lastPage.pageInfo.page + 1
        : undefined,
  });
  useServerPage(queryKey, initialPage);
  const loans = useMemo(
    () => uniqueLoans(result.data?.pages.flatMap((page) => page.items) ?? []),
    [result.data],
  );
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = result;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <>
      <LoansTable filtered={Boolean(attention)} loans={loans} />
      {result.isError ? (
        <ListLoadError message="Loans could not be loaded." onRetry={() => void (result.isFetchNextPageError ? result.fetchNextPage() : result.refetch())} />
      ) : null}
      <InfiniteScrollStatus
        hasMore={Boolean(result.hasNextPage)}
        isLoading={result.isFetchingNextPage}
        itemCount={loans.length}
        loadMore={loadMore}
        noMoreLabel="No more loans"
        paused={result.isError}
      />
    </>
  );
}

/** Fetches an abortable page of loans. */
async function fetchLoansPage({ asOf, attention, page, signal }: {
  asOf?: string;
  attention?: LoanAttentionFilter;
  page: number;
  signal: AbortSignal;
}) {
  const params = new URLSearchParams({ page: String(page) });
  if (asOf) params.set("asOf", asOf);
  if (attention) params.set("attention", attention);
  const response = await fetch(`/api/loans?${params}`, { signal });
  if (!response.ok) throw new Error("Loans request failed.");
  return response.json() as Promise<LoansPage>;
}

/** Deduplicates records that move between pages during concurrent updates. */
function uniqueLoans(loans: LoanRow[]) {
  return Array.from(new Map(loans.map((loan) => [loan.id, loan])).values());
}
