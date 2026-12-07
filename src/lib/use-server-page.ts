"use client";

import { useQueryClient, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { useEffect, useEffectEvent } from "react";

/**
 * Applies a newly server-rendered first page to an infinite-query cache.
 * `initialData` is ignored once a cache entry exists, so without this a list
 * keeps showing old records after a Server Action revalidates the route.
 */
export function applyServerPage<TPage>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  page: TPage,
  matchesServerFilters: boolean,
) {
  if (!matchesServerFilters) {
    // The server page was rendered for other filters: refetch what is on screen.
    void queryClient.invalidateQueries({ exact: true, queryKey });
    return;
  }

  // setQueryData keeps this free of an extra request.
  queryClient.setQueryData(queryKey, { pageParams: [1], pages: [page] });
}

export function useServerPage<TPage>(
  queryKey: QueryKey,
  page: TPage,
  matchesServerFilters = true,
) {
  const queryClient = useQueryClient();
  const apply = useEffectEvent((nextPage: TPage) => {
    applyServerPage(queryClient, queryKey, nextPage, matchesServerFilters);
  });

  // Runs only when the server sends a new page, not when client filters change.
  useEffect(() => apply(page), [page]);
}
