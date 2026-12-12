"use client";

import { showToast } from "@/components/ui/toast";
import * as Dialog from "@radix-ui/react-dialog";
import { Modal } from "@/components/ui/modal";
import { EllipsisVertical, UserRound } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  deleteLoanAction,
  updateLoanAction,
} from "@/features/loans/server/loan-actions";
import type { LoanRow } from "@/server/services/lending-service";
import { LoanPaymentsPanel } from "@/features/loans/components/loan-payments-panel";
import { LoanQrPanel } from "@/features/loans/components/loan-qr-panel";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";

export function LoanDetailsDialog({
  loan,
  onClose,
  showBorrowerLink = true,
}: {
  loan: LoanRow;
  onClose: () => void;
  /** Hide on the borrower's own profile, where the link would point back to the same page. */
  showBorrowerLink?: boolean;
}) {
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const actionsButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Modal
      className="max-w-2xl"
      onClose={onClose}
      onEscapeKeyDown={(event) => {
        if (!isActionsOpen) return;
        event.preventDefault();
        setIsActionsOpen(false);
        actionsButtonRef.current?.focus();
      }}
    >
      <div className="sticky top-0 z-20 flex items-start justify-between border-b border-[#dfe5ec] bg-white px-4 py-3 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#657386]">Loan details</p>
          <Dialog.Title className="mt-1 truncate text-xl font-semibold sm:text-2xl">
            {loan.borrowerName}
          </Dialog.Title>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              aria-expanded={isActionsOpen}
              aria-label="Loan actions"
              className="flex size-10 items-center justify-center rounded-md border border-[#cfd8e3] text-[#2d3745] transition hover:bg-[#f8fafc]"
              onClick={() => setIsActionsOpen((isOpen) => !isOpen)}
              ref={actionsButtonRef}
              type="button"
            >
              <EllipsisVertical aria-hidden="true" size={18} />
            </button>
            {isActionsOpen ? (
              <div className="absolute right-0 top-11 z-10 w-40 rounded-md border border-[#dfe5ec] bg-white p-1 text-sm shadow-lg">
                <button
                  className="flex h-9 w-full items-center rounded px-3 text-left font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
                  onClick={() => {
                    setIsEditing(true);
                    setIsActionsOpen(false);
                  }}
                  type="button"
                >
                  Update loan
                </button>
                <form
                  action={async (formData) => {
                    await deleteLoanAction(formData);
                    showToast("Loan deleted.");
                    onClose();
                  }}
                >
                  <input name="loan_id" type="hidden" value={loan.id} />
                  <ConfirmSubmitButton
                    confirmLabel="Delete loan"
                    confirmMessage="Every payment recorded on this loan is deleted too. This can't be undone."
                    confirmTitle="Delete this loan?"
                    className="flex h-9 w-full items-center gap-2 rounded px-3 text-left font-medium text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-wait disabled:opacity-70"
                    pendingLabel="Deleting…"
                  >
                    Delete loan
                  </ConfirmSubmitButton>
                </form>
              </div>
            ) : null}
          </div>
          <button
            className="min-h-11 rounded-md border border-[#cfd8e3] px-3 py-2 text-sm font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>
      </div>

      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
        {showBorrowerLink && loan.borrowerId ? (
          <div className="mb-4 flex sm:mb-5">
            <Link
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#cfd8e3] px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc] sm:min-h-10 sm:flex-none sm:rounded-md sm:border-transparent sm:bg-[var(--mp-action)] sm:text-white sm:hover:bg-[var(--mp-action-hover)]"
              href={`/borrowers/${encodeURIComponent(loan.borrowerId)}`}
            >
              <UserRound aria-hidden="true" className="sm:hidden" size={16} />
              <span>View <span className="hidden sm:inline">borrower </span>profile</span>
            </Link>
          </div>
        ) : null}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-4">
          <Detail label="Status" value={<StatusBadge status={loan.status} />} />
          <Detail label="Amount" value={loan.amount} />
          <Detail label="Total paid" value={loan.totalPaid} />
          <Detail label="Remaining" value={loan.remainingAmount} />
          <Detail label="Daily payment" value={loan.dailyPayment} />
          <Detail desktopOnly label="Interest rate" value={loan.interestRate} />
          <Detail desktopOnly label="Start date" value={loan.startDate} />
          <Detail label="End date" value={loan.endDate} />
        </dl>

        <LoanQrPanel loanId={loan.id} />
        <LoanPaymentsPanel loanId={loan.id} />

        {isEditing ? (
          <form
            action={async (formData) => {
              await updateLoanAction(formData);
              showToast("Loan updated.");
              onClose();
            }}
            className="mt-6 grid gap-4 border-t border-[#eef2f6] pt-5 sm:grid-cols-2"
          >
            <input name="loan_id" type="hidden" value={loan.id} />
            <Field
              defaultValue={loan.amountValue}
              label="Amount"
              min="1"
              name="amount"
              required
              step="0.01"
              type="number"
            />
            <Field
              defaultValue={loan.interestRateValue}
              label="Interest"
              min="0"
              name="interest_rate"
              required
              step="0.01"
              type="number"
            />
            <Field
              defaultValue={loan.dailyPaymentValue}
              label="Daily payment"
              min="0.01"
              name="daily_payment"
              required
              step="0.01"
              type="number"
            />
            <Select
              defaultValue={loan.status}
              label="Status"
              name="status"
              options={[
                { value: "active", label: "Active" },
                { value: "completed", label: "Completed" },
                { value: "overdue", label: "Overdue" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
            <Field
              defaultValue={loan.startDateInput}
              label="Start date"
              name="start_date"
              required
              type="date"
            />
            <Field
              defaultValue={loan.endDateInput}
              label="End date"
              name="end_date"
              required
              type="date"
            />
            <div className="flex items-end sm:col-span-2">
              <ConfirmSubmitButton
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-wait disabled:opacity-70"
                confirmLabel="Save changes"
                confirmMessage="The remaining balance is recalculated from the amount you entered. Check the amount and status before saving."
                confirmTitle={`Update ${loan.borrowerName}'s loan?`}
                confirmTone="primary"
                pendingLabel="Updating loan…"
              >
                Update loan
              </ConfirmSubmitButton>
            </div>
          </form>
        ) : null}
      </div>
    </Modal>
  );
}

function Field({
  defaultValue,
  label,
  min,
  name,
  required,
  step,
  type,
}: {
  defaultValue: string;
  label: string;
  min?: string;
  name: string;
  required?: boolean;
  step?: string;
  type: "date" | "number";
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        defaultValue={defaultValue}
        min={min}
        name={name}
        required={required}
        step={step}
        type={type}
      />
    </label>
  );
}

function Detail({ desktopOnly, label, value }: { desktopOnly?: boolean; label: string; value: React.ReactNode }) {
  return (
    <div className={desktopOnly ? "hidden sm:block" : "min-w-0"}>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#657386]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-[#15191f]">{value}</dd>
    </div>
  );
}
