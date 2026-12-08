import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { colomboToday } from "@/shared/loan-dates";
import { cache } from "react";
import { PageSection } from "@/components/ui/page-section";
import { LinesSkeleton, ListSkeleton } from "@/components/ui/section-skeletons";
import { getBorrowerHeaderData, getBorrowerProfileData } from "@/server/services/lending-service";
import { BorrowerLoansInfiniteGrid } from "@/features/borrowers/components/borrower-loans-infinite-grid";
import { EditBorrowerDialog } from "@/features/borrowers/components/borrowers-table";
import { CreateLoanForm } from "@/features/loans/components/create-loan-form";

export const metadata: Metadata = { title: "Borrower profile | MortgagePro" };

export const dynamic = "force-dynamic";

// One request, shared by the details and the Create loan button.
const loadBorrower = cache(getBorrowerHeaderData);

/** Renders the profile shell; borrower details and loans load separately. */
export default async function BorrowerProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ borrowerId: string }>;
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const { borrowerId } = await params;
  const { status } = await searchParams;
  const loanStatus = status === "completed" ? "completed" : undefined;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between md:mb-8">
        <div className="min-w-0 flex-1">
          <PageSection
            errorTitle="Borrower details could not load"
            fallback={<LinesSkeleton label="Loading borrower details…" />}
            key={borrowerId}
          >
            <BorrowerDetails borrowerId={borrowerId} />
          </PageSection>
        </div>
        <div className="flex flex-wrap gap-2 sm:shrink-0 sm:justify-end">
          {/* Offered only once the borrower is confirmed to belong to this lender. */}
          <PageSection fallback={null} key={borrowerId}>
            <CreateLoanAction borrowerId={borrowerId} />
          </PageSection>
          <Link
            className="flex h-10 items-center rounded-md border border-[#cfd8e3] px-4 text-sm font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
            href="/borrowers"
          >
            Back
          </Link>
        </div>
      </div>

      <PageSection
        errorTitle="Loans could not load"
        fallback={<ListSkeleton label="Loading loans…" title="Loans" />}
        key={`${borrowerId}:${loanStatus ?? "all"}`}
      >
        <BorrowerLoans borrowerId={borrowerId} loanStatus={loanStatus} />
      </PageSection>
    </div>
  );
}

async function BorrowerDetails({ borrowerId }: { borrowerId: string }) {
  const { borrower } = await loadBorrower(borrowerId);

  if (!borrower) {
    notFound();
  }

  return (
    <>
      <h1 className="break-words text-2xl font-semibold md:text-3xl">{borrower.name}</h1>
      <div className="mt-2 space-y-1 text-sm text-[#657386]">
        <p>{borrower.businessName || "No business name"}</p>
        <p>
          Contact:{" "}
          {borrower.contactInfo ? (
            <a className="font-semibold text-[var(--mp-primary)] underline-offset-4 hover:underline" href={`tel:${borrower.contactInfo}`}>
              {borrower.contactInfo}
            </a>
          ) : "No contact number"}
        </p>
        <p>Address: {borrower.addressInfo || "No address"}</p>
      </div>
    </>
  );
}

async function CreateLoanAction({ borrowerId }: { borrowerId: string }) {
  const { borrower, currency } = await loadBorrower(borrowerId);

  return borrower ? (
    <>
      <CreateLoanForm
        borrowerId={borrower.id}
        currency={currency}
        defaultStartDate={colomboToday()}
      />
      <EditBorrowerDialog borrower={{ ...borrower, createdAt: "" }} />
    </>
  ) : null;
}

async function BorrowerLoans({ borrowerId, loanStatus }: { borrowerId: string; loanStatus?: "completed" }) {
  const { borrower, loans, pageInfo } = await getBorrowerProfileData(borrowerId, {
    page: 1,
    pageSize: 5,
    loanStatus,
  });

  // A missing borrower is reported by the details section.
  if (!borrower) {
    return null;
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-2 md:mb-6 md:grid-cols-4 md:gap-4">
        <SummaryCard label="Total loans" value={String(borrower.loanCount ?? 0)} />
        <SummaryCard
          label="Active loans"
          value={String(borrower.activeLoanCount ?? 0)}
        />
        <SummaryCardLink
          active={loanStatus === "completed"}
          href={
            loanStatus === "completed"
              ? `/borrowers/${borrower.id}`
              : `/borrowers/${borrower.id}?status=completed`
          }
          label="Completed loans"
          value={String(borrower.completedLoanCount ?? 0)}
        />
        <SummaryCard label="Status" value={borrower.status} />
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Loans</h2>
        </div>
        <BorrowerLoansInfiniteGrid
          borrowerId={borrower.id}
          initialPage={{ items: loans, pageInfo }}
          status={loanStatus}
        />
      </section>
    </>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="portal-card p-3 md:p-5">
      <p className="text-xs font-medium text-[#657386] md:text-sm">{label}</p>
      <p className="mt-2 truncate text-xl font-semibold capitalize md:mt-3 md:text-2xl">{value}</p>
    </article>
  );
}

function SummaryCardLink({
  active,
  href,
  label,
  value,
}: {
  active: boolean;
  href: string;
  label: string;
  value: string;
}) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`rounded-lg border p-3 shadow-sm transition md:p-5 ${
        active
          ? "border-[#1d4ed8] bg-[#eef4ff]"
          : "border-[#dfe5ec] bg-white hover:border-[#b9c7d8] hover:bg-[#f8fafc]"
      }`}
      href={href}
      scroll={false}
    >
      <p className="text-xs font-medium text-[#657386] md:text-sm">{label}</p>
      <p className="mt-2 text-xl font-semibold text-[#15191f] md:mt-3 md:text-2xl">{value}</p>
    </Link>
  );
}
