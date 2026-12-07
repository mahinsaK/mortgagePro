"use client";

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

export function LoansTable({ loans }: { loans: LoanRow[] }) {
  const [selectedLoan, setSelectedLoan] = useState<LoanRow | null>(null);

  return (
    <>
      <div className="divide-y divide-[#eef2f6] lg:hidden">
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
              <RecordProgress percent={paidPercent(loan)} />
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
        {loans.length === 0 ? (
          <p className="p-5 text-sm text-[#657386]">No loans found.</p>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="hidden w-full min-w-[1100px] border-collapse text-left text-sm lg:table">
          <thead className="record-list-head">
            <tr>
              <th className="px-5 py-3 font-semibold">QR</th>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 text-right font-semibold">Amount</th>
              <th className="px-5 py-3 text-right font-semibold">Total paid</th>
              <th className="px-5 py-3 text-right font-semibold">Remaining</th>
              <th className="px-5 py-3 text-right font-semibold">Daily payment</th>
              <th className="px-5 py-3 text-right font-semibold">Interest</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr
                className="record-list-row cursor-pointer"
                key={loan.id}
                onClick={() => setSelectedLoan(loan)}
              >
                <td
                  className="px-5 py-4"
                  onClick={(event) => event.stopPropagation()}
                >
                  <LoanQrTableActions loanId={loan.id} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <RecordAvatar name={loan.borrowerName} />
                    <button className="min-w-0 truncate rounded text-left font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb]" onClick={(event) => { event.stopPropagation(); setSelectedLoan(loan); }} title={loan.borrowerName} type="button">{loan.borrowerName}</button>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums">{loan.amount}</td>
                <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums">{loan.totalPaid}</td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums">
                  {loan.remainingAmount}
                  <span className="ml-auto block w-full max-w-28"><RecordProgress percent={paidPercent(loan)} /></span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-[var(--mp-muted)]">{loan.dailyPayment}</td>
                <td className="px-5 py-4 text-right tabular-nums">{loan.interestRate}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={loan.status} />
                  <p className="mt-1 text-xs text-[var(--mp-muted)]">Ends {loan.endDate}</p>
                </td>
              </tr>
            ))}
            {loans.length === 0 ? (
              <tr className="border-t border-[#eef2f6]">
                <td className="px-5 py-6 text-[#657386]" colSpan={8}>
                  No loans found.
                </td>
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

/** The bar is a visual cue; the exact paid and remaining values stay visible. */
function paidPercent(loan: LoanRow) {
  const amount = Number(loan.amountValue);
  const paid = Number(loan.totalPaid.replace(/[^0-9.-]/g, ""));
  if (!(amount > 0) || !(paid > 0)) return 0;
  return Math.min(100, Math.round((paid / amount) * 100));
}
