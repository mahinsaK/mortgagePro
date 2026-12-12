"use client";

import { ListLoadError } from "@/components/ui/list-load-error";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import type { CollectorRow, PageInfo } from "@/server/services/lending-service";
import { InfiniteScrollStatus } from "@/components/ui/infinite-scroll-status";
import { infiniteQueryKeys } from "@/lib/infinite-query-keys";
import { CollectorsTable } from "./collectors-table";
import { useServerPage } from "@/lib/use-server-page";

type CollectorsPage = { items: CollectorRow[]; pageInfo: PageInfo };

/** Appends collector pages as the user approaches the directory end. */
export function CollectorsInfiniteList({ initialPage }: { initialPage: CollectorsPage }) {
  const queryKey = infiniteQueryKeys.collectors();
  const result = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchCollectorsPage(pageParam, signal),
    initialData: { pages: [initialPage], pageParams: [1] },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pageInfo.page < lastPage.pageInfo.totalPages ? lastPage.pageInfo.page + 1 : undefined,
  });
  useServerPage(queryKey, initialPage);
  const collectors = useMemo(
    () => Array.from(new Map((result.data?.pages.flatMap((page) => page.items) ?? []).map((collector) => [collector.id, collector])).values()),
    [result.data],
  );
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = result;
  const loadMore = useCallback(() => { if (hasNextPage && !isFetchingNextPage) void fetchNextPage(); }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return <><CollectorsTable collectors={collectors} />{result.isError ? <ListLoadError message="Collectors could not be loaded." onRetry={() => void (result.isFetchNextPageError ? result.fetchNextPage() : result.refetch())} /> : null}<InfiniteScrollStatus hasMore={Boolean(result.hasNextPage)} isLoading={result.isFetchingNextPage} itemCount={collectors.length} loadMore={loadMore} noMoreLabel="No more collectors" paused={result.isError} /></>;
}

/** Fetches an abortable collector page. */
async function fetchCollectorsPage(page: number, signal: AbortSignal) {
  const response = await fetch(`/api/collectors?page=${page}`, { signal });
  if (!response.ok) throw new Error("Collectors request failed.");
  return response.json() as Promise<CollectorsPage>;
}
