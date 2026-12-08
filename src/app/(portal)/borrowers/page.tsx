import type { Metadata } from "next";
import Link from "next/link";
import { DateRangeCsvExport } from "@/components/export/csv-export-button";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { getBorrowersPageData } from "@/server/services/lending-service";
import type { BorrowerAttentionFilter } from "@/server/services/lending-service";
import { AddBorrowerForm } from "@/features/borrowers/components/add-borrower-form";
import { BorrowersInfiniteList } from "@/features/borrowers/components/borrowers-infinite-list";

export const metadata: Metadata = { title: "Borrowers | MortgagePro" };

export const dynamic = "force-dynamic";

/** Renders the borrower page shell; the directory loads on its own. */
export default async function BorrowersPage({
  searchParams,
}: {
  searchParams: Promise<{ attention?: string; page?: string; q?: string }>;
}) {
  const { attention: requestedAttention, q } = await searchParams;
  const attention = requestedAttention === "missing-phone"
    ? "missing-phone"
    : undefined;
  const query = String(q ?? "").trim().slice(0, 100);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Borrower profiles</h1>
        </div>
        <div className="flex items-center gap-2">
          <DateRangeCsvExport
            exportOptions={[{ label: "Export borrowers added in range", path: "/api/exports/borrowers" }]}
            labelled
          />
          <AddBorrowerForm />
        </div>
      </div>

      {attention ? (
        <div className="mb-5 flex flex-col gap-3 rounded-lg border border-[#fed7aa] bg-[#fff7ed] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#9a3412]">
              Borrowers missing a usable phone number
            </p>
            <p className="mt-1 text-sm text-[#7c2d12]">
              Showing active borrowers who cannot currently be contacted by phone or SMS.
            </p>
          </div>
          <Link
            className="shrink-0 text-sm font-semibold text-[#9a3412] underline-offset-4 hover:underline"
            href="/borrowers"
            scroll={false}
          >
            Clear filter
          </Link>
        </div>
      ) : null}

      <PageSection
        errorTitle="Borrowers could not load"
        fallback={<ListSkeleton label="Loading borrowers…" />}
        key={`${attention ?? "all"}:${query}`}
      >
        <BorrowersSection attention={attention} query={query} />
      </PageSection>
    </div>
  );
}

async function BorrowersSection({ attention, query }: { attention?: BorrowerAttentionFilter; query: string }) {
  const { borrowers, pageInfo } = await getBorrowersPageData({ attention, page: 1, pageSize: 20, query });

  return (
    <BorrowersInfiniteList
      attention={attention}
      initialPage={{ items: borrowers, pageInfo }}
      initialQuery={query}
    />
  );
}
