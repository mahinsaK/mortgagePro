import type { ReactNode } from "react";
import Link from "next/link";
import { DateRangeCsvExport } from "@/components/export/csv-export-button";
import { AddBorrowerForm } from "@/features/borrowers/components/add-borrower-form";

/**
 * Borrowers page layout, shared by the page and its route placeholder so the
 * placeholder has the same shape and nothing moves when the page arrives.
 */
export function BorrowersPageShell({
  children,
  missingPhoneFilter = false,
}: {
  children: ReactNode;
  missingPhoneFilter?: boolean;
}) {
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

      {missingPhoneFilter ? (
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

      {children}
    </div>
  );
}
