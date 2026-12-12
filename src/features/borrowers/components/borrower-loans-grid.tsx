"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import type { LoanRow } from "@/server/services/lending-service";
import { LoanDetailsDialog } from "@/features/loans/components/loan-details-dialog";
import { LoanQrTableActions } from "@/features/loans/components/loan-qr-table-actions";
import { StatusBadge } from "@/components/ui/status-badge";

export function BorrowerLoansGrid({ completedOnly = false, loans }: { completedOnly?: boolean; loans: LoanRow[] }) {
  const [selectedLoan, setSelectedLoan] = useState<LoanRow | null>(null);

  return (
    <>
      <div className="grid gap-2 sm:gap-4 xl:grid-cols-2">
        {loans.map((loan) => (
          <article
            className="portal-card portal-card--interactive group relative cursor-pointer p-3 sm:p-4 md:p-5"
            key={loan.id}
          >
            <button
              aria-label="View loan details and payments"
              className="absolute inset-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
              onClick={() => setSelectedLoan(loan)}
              type="button"
            />
            {/* Phones show a short summary; the popup has the rest, including the QR code. */}
            <div className="pointer-events-none sm:hidden">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold tabular-nums">{loan.amount}</h3>
                <StatusBadge status={loan.status} />
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-3">
                <Detail label="Remaining" value={loan.remainingAmount} />
                <Detail label="Daily payment" value={loan.dailyPayment} />
              </dl>
              <p className="mt-2 flex items-center justify-between gap-2 text-xs text-[#657386]">
                <span>
                  {loan.startDate} – {loan.endDate}
                </span>
                <ChevronRight aria-hidden="true" className="shrink-0" size={16} />
              </p>
              {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
            </div>
            <div className="hidden gap-5 sm:flex">
              <div className="shrink-0">
                <LoanQrTableActions loanId={loan.id} />
              </div>
              <div className="pointer-events-none min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#657386]">
                      Loan amount
                    </p>
                    <h3 className="mt-1 text-xl font-semibold">{loan.amount}</h3>
                  </div>
                  <StatusBadge status={loan.status} />
                </div>

                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Detail label="Total paid" value={loan.totalPaid} />
                  <Detail label="Remaining" value={loan.remainingAmount} />
                  <Detail label="Daily payment" value={loan.dailyPayment} />
                  <Detail label="Interest" value={loan.interestRate} />
                  <Detail label="Start date" value={loan.startDate} />
                  <Detail label="End date" value={loan.endDate} />
                </dl>
                {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
              </div>
            </div>
          </article>
        ))}
        {loans.length === 0 ? (
          <div className="portal-card">
            <EmptyState
              hint={completedOnly ? "Choose Completed loans again to see every loan." : "Use Create loan at the top of this page."}
              title={completedOnly ? "No completed loans yet" : "No loans yet"}
            />
          </div>
        ) : null}
      </div>

      {selectedLoan ? (
        <LoanDetailsDialog
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
          showBorrowerLink={false}
        />
      ) : null}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#657386]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-[#15191f]">{value}</dd>
    </div>
  );
}
