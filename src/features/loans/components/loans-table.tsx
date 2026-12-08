"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useState } from "react";
import dynamic from "next/dynamic";
import type { LoanRow } from "@/server/services/lending-service";
import { LoanQrTableActions } from "@/features/loans/components/loan-qr-table-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { RecordAvatar, RecordProgress } from "@/components/ui/record-list";

const LoanDetailsDialog = dynamic(
  () => import("@/features/loans/components/loan-details-dialog").then((module) => module.LoanDetailsDialog),
  { loading: () => <p className="p-4 text-sm text-[#657386]" role="status">Opening loan details…</p> },
);

export function LoansTable({ filtered = false, loans }: { filtered?: boolean; loans: LoanRow[] }) {
  const [selectedLoan, setSelectedLoan] = useState<LoanRow | null>(null);

  const empty = (
    <EmptyState
      action={filtered ? { href: "/loans", label: "Show all loans" } : { href: "/borrowers", label: "Choose a borrower" }}
      hint={filtered ? "No unfinished loan falls in this view." : "Loans are created from a borrower's profile."}
      title={filtered ? "Nothing needs attention here" : "No loans yet"}
    />
  );

  return (
    <>
      <div className="divide-y divide-[#eef2f6] xl:hidden">
        {loans.map((loan) => (
          <article
            className="record-list-mobile p-4 active:bg-[var(--mp-row-hover)]"
            key={loan.id}
          >
            <button
              className="block w-full text-left"
              onClick={() => setSelectedLoan(loan)}
              type="button"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <RecordAvatar name={loan.borrowerName} />
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{loan.borrowerName}</p>
                    <p className="mt-0.5 text-xs text-[var(--mp-muted)]">Ends {loan.endDate}</p>
                    {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
                  </div>
                </div>
                <StatusBadge status={loan.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-[#f8fafc] p-3.5">
                <MobileDetail label="Amount" value={loan.amount} />
                <MobileDetail label="Remaining" value={loan.remainingAmount} />
                <MobileDetail label="Paid" value={loan.totalPaid} />
                <MobileDetail label="Daily" value={loan.dailyPayment} />
              </dl>
              <RecordProgress percent={loan.paidPercent} />
            </button>
            <div className="mt-2 flex items-center justify-between gap-3">
              <button
                className="text-left text-sm font-semibold text-[#1d4ed8]"
                onClick={() => setSelectedLoan(loan)}
                type="button"
              >
                View loan details
              </button>
              <LoanQrTableActions loanId={loan.id} />
            </div>
          </article>
        ))}
        {loans.length === 0 ? empty : null}
      </div>

      <div className="overflow-x-auto">
        <table className="hidden w-full border-collapse text-left text-sm xl:table">
          <thead className="record-list-head">
            <tr>
              <th className="py-3 pl-5 pr-3 font-semibold">Borrower</th>
              <th className="px-3 py-3 text-right font-semibold">Amount</th>
              <th className="px-3 py-3 text-right font-semibold">Total paid</th>
              <th className="px-3 py-3 text-right font-semibold">Remaining</th>
              <th className="px-3 py-3 text-right font-semibold">Daily payment</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="py-3 pl-3 pr-5 font-semibold">QR</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr
                className="record-list-row cursor-pointer"
                key={loan.id}
                onClick={() => setSelectedLoan(loan)}
              >
                <td className="w-full max-w-0 py-4 pl-5 pr-3">
                  <div className="flex min-w-40 items-center gap-3">
                    <RecordAvatar name={loan.borrowerName} />
                    <button className="min-w-0 break-words rounded text-left font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb]" onClick={(event) => { event.stopPropagation(); setSelectedLoan(loan); }} type="button">{loan.borrowerName}</button>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right font-semibold tabular-nums">
                  {loan.amount}
                  <span className="block text-xs font-normal text-[var(--mp-muted)]">{loan.interestRate} interest</span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right tabular-nums">{loan.totalPaid}</td>
                <td className="whitespace-nowrap px-3 py-4 text-right font-semibold tabular-nums">
                  {loan.remainingAmount}
                  <span className="ml-auto block w-full max-w-28"><RecordProgress percent={loan.paidPercent} /></span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right tabular-nums text-[var(--mp-muted)]">{loan.dailyPayment}</td>
                <td className="whitespace-nowrap px-3 py-4">
                  <StatusBadge status={loan.status} />
                  <p className="mt-1 text-xs text-[var(--mp-muted)]">Ends {loan.endDate}</p>
                  {loan.pastEndDate ? <span className="status-warning-text block text-xs font-semibold">Past end date</span> : null}
                </td>
                <td
                  className="py-4 pl-3 pr-5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <LoanQrTableActions loanId={loan.id} />
                </td>
              </tr>
            ))}
            {loans.length === 0 ? (
              <tr className="border-t border-[#eef2f6]">
                <td colSpan={7}>{empty}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {selectedLoan ? (
        <LoanDetailsDialog
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
        />
      ) : null}
    </>
  );
}

function MobileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#657386]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-[#15191f]">{value}</dd>
    </div>
  );
}
