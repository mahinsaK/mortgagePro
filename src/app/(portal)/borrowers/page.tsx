import type { Metadata } from "next";
import { PageSection } from "@/components/ui/page-section";
import { ListSkeleton } from "@/components/ui/section-skeletons";
import { getBorrowersPageData } from "@/server/services/lending-service";
import type { BorrowerAttentionFilter } from "@/server/services/lending-service";
import { BorrowersInfiniteList } from "@/features/borrowers/components/borrowers-infinite-list";
import { BorrowersPageShell } from "@/features/borrowers/components/borrowers-page-shell";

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
    <BorrowersPageShell missingPhoneFilter={attention === "missing-phone"}>
      <PageSection
        errorTitle="Borrowers could not load"
        fallback={<ListSkeleton label="Loading borrowers…" />}
        key={`${attention ?? "all"}:${query}`}
      >
        <BorrowersSection attention={attention} query={query} />
      </PageSection>
    </BorrowersPageShell>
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
