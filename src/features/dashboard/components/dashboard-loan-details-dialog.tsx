"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { Phone, UserRound } from "lucide-react";
import Link from "next/link";
import type { DashboardLoan } from "@/features/dashboard/server/dashboard-service";
import { LoanPaymentsPanel } from "@/features/loans/components/loan-payments-panel";
import { LoanQrPanel } from "@/features/loans/components/loan-qr-panel";

export function DashboardLoanDetailsDialog({
  loan,
  onClose,
}: {
  loan: DashboardLoan;
  onClose: () => void;
}) {
  return (
        <Modal className="max-w-2xl" onClose={onClose}>
      <div className="sticky top-0 z-20 flex items-start justify-between gap-3 border-b border-[#dfe5ec] bg-white px-4 py-3 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#657386]">Loan details</p>
          <Dialog.Title className="mt-1 truncate text-xl font-semibold sm:text-2xl">
            {loan.borrower}
          </Dialog.Title>
        </div>
        <button
          className="shrink-0 rounded-full border border-[#cfd8e3] px-4 py-2 sm:rounded-md sm:px-3 text-sm font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
          onClick={onClose}
          type="button"
        >
          Close
        </button>
      </div>
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
        <div className="mb-4 flex gap-2 sm:mb-5">
          {loan.borrowerPhone ? (
            <a
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#2563eb] text-sm font-semibold text-white sm:hidden"
              href={`tel:${loan.borrowerPhone}`}
            >
              <Phone aria-hidden="true" size={16} />
              Call
            </a>
          ) : null}
          <Link
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#cfd8e3] px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc] sm:min-h-10 sm:flex-none sm:rounded-md sm:border-transparent sm:bg-[#15191f] sm:text-white sm:hover:bg-[#2d3745]"
            href={`/borrowers/${encodeURIComponent(loan.borrowerId)}`}
          >
            <UserRound aria-hidden="true" className="sm:hidden" size={16} />
            <span>View <span className="hidden sm:inline">borrower </span>profile</span>
          </Link>
        </div>
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-[#f8fafc] p-4 sm:hidden">
          <div className="min-w-0">
            <p className="text-xs text-[#657386]">Remaining</p>
            <p className="mt-0.5 break-words text-2xl font-semibold tabular-nums">{loan.remainingAmount}</p>
          </div>
          <StatusBadge status={loan.status} />
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-4">
          <Detail desktopOnly label="Borrower" value={loan.borrower} />
          <Detail desktopOnly label="Contact" value={loan.borrowerContact || "No contact"} />
          <Detail desktopOnly label="Status" value={loan.status} />
          <Detail label="Amount" value={loan.amount} />
          <Detail label="Total paid" value={loan.totalPaid} />
          <Detail desktopOnly label="Remaining" value={loan.remainingAmount} />
          <Detail label="Daily payment" value={loan.dailyPayment} />
          <Detail label="End date" value={loan.endDate} />
        </dl>
        <LoanQrPanel loanId={loan.id} />
        <LoanPaymentsPanel loanId={loan.id} />
      </div>
    </Modal>
  );
}

function Detail({ desktopOnly, label, value }: { desktopOnly?: boolean; label: string; value: string }) {
  return (
    <div className={desktopOnly ? "hidden sm:block" : "min-w-0"}>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#657386]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-[#15191f]">{value}</dd>
    </div>
  );
}
