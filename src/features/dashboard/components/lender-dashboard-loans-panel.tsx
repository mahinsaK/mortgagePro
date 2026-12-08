"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { ListLoadError } from "@/components/ui/list-load-error";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { DashboardLoan } from "@/features/dashboard/server/dashboard-service";
import { DashboardLoanDetailsDialog } from "@/features/dashboard/components/dashboard-loan-details-dialog";
import { DateRangeCsvExport } from "@/components/export/csv-export-button";
import { InfiniteScrollStatus } from "@/components/ui/infinite-scroll-status";
import { infiniteQueryKeys } from "@/lib/infinite-query-keys";
import { StatusBadge } from "@/components/ui/status-badge";
import { RecordAvatar, RecordProgress } from "@/components/ui/record-list";
import { useServerPage } from "@/lib/use-server-page";
type PageInfo = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

/** Provides searchable infinite loan loading for the lender dashboard. */
export function LenderDashboardLoansPanel({
  initialPage,
  initialQuery,
}: {
  initialPage: { items: DashboardLoan[]; pageInfo: PageInfo };
  initialQuery: string;
}) {
  const [selectedLoan, setSelectedLoan] = useState<DashboardLoan | null>(null);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setQuery(searchInput.trim().slice(0, 100)),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const queryKey = infiniteQueryKeys.dashboardLoans(query);

  const result = useInfiniteQuery({

    queryKey,
    queryFn: ({ pageParam, signal }) => fetchDashboardLoans(query, pageParam, signal),
    initialData: query === initialQuery
      ? { pages: [initialPage], pageParams: [1] }
      : undefined,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.page < lastPage.pageInfo.totalPages
        ? lastPage.pageInfo.page + 1
        : undefined,
  });
  useServerPage(queryKey, initialPage, query === initialQuery);
  const loans = useMemo(
    () => Array.from(new Map(
      (result.data?.pages.flatMap((page) => page.items) ?? []).map((loan) => [loan.id, loan]),
    ).values()),
    [result.data],
  );
  const total = result.data?.pages[0]?.pageInfo.total ?? 0;
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = result;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const empty = query ? (
    <EmptyState hint="Try part of the name or phone number." title="No loan matches that search" />
  ) : (
    <EmptyState action={{ href: "/borrowers", label: "Choose a borrower" }} hint="Loans are created from a borrower's profile." title="No loans yet" />
  );

  return (
    <div className="mt-4 sm:mt-6">
      <section className="portal-card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#dfe5ec] p-4 lg:flex-nowrap lg:px-5">
          <div className="mr-auto lg:mr-2">
            <h2 className="text-xl font-semibold">Loans</h2>
            <p aria-live="polite" className="whitespace-nowrap text-xs text-[#657386]">
              {result.isPending ? "Searching…" : `${loans.length} of ${total} shown`}
            </p>
          </div>
          <div className="order-last flex w-full gap-2 lg:order-none lg:flex-1">
            <label className="flex h-11 min-w-0 flex-1 items-center rounded-xl border border-[#cfd8e3] bg-[var(--mp-surface-muted)] px-3 transition focus-within:border-[#1d4ed8] focus-within:ring-2 focus-within:ring-[#dbeafe]">
              <span className="sr-only">Search loans</span>
              <Search aria-hidden="true" className="mr-2 shrink-0 text-[#657386]" size={18} />
              <input
                className="h-full min-w-0 flex-1 border-0 !bg-transparent text-sm outline-none"
                maxLength={100}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search name or phone number"
                type="search"
                value={searchInput}
              />
            </label>
            {searchInput ? (
              <button aria-label="Clear loan search" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#cfd8e3]" onClick={() => { setSearchInput(""); setQuery(""); }} type="button"><X aria-hidden="true" size={16} /></button>
            ) : null}
          </div>
          <DateRangeCsvExport
            exportOptions={[
              { label: "Export payments", path: "/api/exports/payments" },
              { label: "Export borrowers", path: "/api/exports/borrowers" },
            ]}
            labelled
          />
        </div>
        <div className="divide-y divide-[#eef2f6] xl:hidden">
          {loans.map((loan) => (
            <button
              className="block w-full p-4 text-left transition active:bg-[#f8fafc]"
              key={loan.id}
              onClick={() => setSelectedLoan(loan)}
              type="button"
            >
              <span className="flex items-center gap-3">
                <RecordAvatar name={loan.borrower} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{loan.borrower}</span>
                  <span className="block truncate text-xs text-[#657386]">{loan.borrowerContact || "No contact"}</span>
                </span>
                <StatusBadge status={loan.status} />
              </span>
              <span className="mt-3 grid grid-cols-2 gap-3 text-xs text-[#657386]">
                <span>
                  Remaining
                  <span className="block text-sm font-semibold tabular-nums text-[var(--foreground)]">{loan.remainingAmount}</span>
                </span>
                <span className="text-right">
                  Daily
                  <span className="block text-sm font-semibold tabular-nums text-[var(--foreground)]">{loan.dailyPayment}</span>
                </span>
              </span>
              <RecordProgress percent={loan.paidPercent} />
              <span className="mt-1.5 block text-xs text-[#657386]">
                {loan.amount} loan · ends {loan.endDate}
              </span>
              {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
            </button>
          ))}
          {loans.length === 0 && !result.isPending && !result.isError ? empty : null}
        </div>
        <div className="@container hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            {/* Set shares keep the gaps even; otherwise the name column takes the spare width. */}
            <colgroup>
              <col className="w-[21%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
              <col className="w-[18%]" />
              <col className="w-[16%]" />
            </colgroup>
            <thead className="record-list-head">
              <tr>
                <th className="px-4 py-3 font-semibold">Borrower</th>
                <th className="px-3 py-3 text-right font-semibold">Loan amount</th>
                <th className="px-3 py-3 text-right font-semibold">Daily payment</th>
                <th className="px-3 py-3 text-right font-semibold">Total paid</th>
                <th className="px-3 py-3 text-right font-semibold">Remaining</th>
                <th className="py-3 pl-8 pr-4 @min-[1100px]:pl-16 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr
                  className="record-list-row cursor-pointer"
                  key={loan.id}
                  onClick={() => setSelectedLoan(loan)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <RecordAvatar name={loan.borrower} />
                      <div className="min-w-32">
                        <button className="block max-w-36 truncate @min-[960px]:max-w-44 @min-[1200px]:max-w-60 rounded text-left font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb]" onClick={(event) => { event.stopPropagation(); setSelectedLoan(loan); }} title={loan.borrower} type="button">{loan.borrower}</button>
                        <p className="text-xs text-[#657386]">{loan.borrowerContact || "No contact"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">{loan.amount}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-[#657386]">{loan.dailyPayment}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{loan.totalPaid}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">
                    {loan.remainingAmount}
                    <span className="ml-auto block w-full max-w-28">
                      <RecordProgress percent={loan.paidPercent} />
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 pl-8 pr-4 @min-[1100px]:pl-16">
                    <StatusBadge status={loan.status} />
                    <p className="mt-1 text-xs text-[#657386]">Ends {loan.endDate}</p>
                    {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
                  </td>
                </tr>
              ))}
              {loans.length === 0 && !result.isPending && !result.isError ? (
                <tr className="border-t border-[#eef2f6]">
                  <td colSpan={6}>{empty}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {result.isError ? (
          <ListLoadError message="Loans could not be loaded." onRetry={() => void (result.isFetchNextPageError ? result.fetchNextPage() : result.refetch())} />
        ) : null}
        <InfiniteScrollStatus hasMore={Boolean(result.hasNextPage)} isLoading={result.isFetchingNextPage} itemCount={loans.length} loadMore={loadMore} noMoreLabel="No more loans" paused={result.isError} />
      </section>

      {selectedLoan ? (
        <DashboardLoanDetailsDialog
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
        />
      ) : null}
    </div>
  );
}

/** Fetches an abortable dashboard loan page for the active search. */
async function fetchDashboardLoans(query: string, page: number, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  const response = await fetch(`/api/dashboard/loans?${params}`, { signal });
  if (!response.ok) throw new Error("Dashboard loans request failed.");
  return response.json() as Promise<{ items: DashboardLoan[]; pageInfo: PageInfo }>;
}
