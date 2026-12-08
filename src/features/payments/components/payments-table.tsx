"use client";

import { EmptyState } from "@/components/ui/empty-state";
import type { PaymentRow } from "@/server/services/lending-service";
import { DeletePaymentButton } from "@/features/payments/components/delete-payment-button";
import { LocalTimestamp } from "@/components/ui/local-timestamp";
import { SwipeHint, SwipeRow } from "@/components/ui/swipe-row";
import { RecordAvatar } from "@/components/ui/record-list";

/** Renders payment records as compact mobile cards and a desktop table. */
export function PaymentsTable({ payments, onDeleted }: {
  payments: PaymentRow[];
  onDeleted?: () => void | Promise<void>;
}) {
  return (
    <>
      <div className="divide-y divide-[#eef2f6] xl:hidden">
        {payments.length > 0 ? <SwipeHint>Swipe a row left, or tap ⋯, to delete.</SwipeHint> : null}
        {payments.map((payment) => (
          <SwipeRow actions={<DeletePaymentButton onDeleted={onDeleted} paymentId={payment.id} />} key={payment.id} label={`Actions for payment from ${payment.borrowerName}`}>
            <article className="record-list-mobile py-4 pl-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <RecordAvatar name={payment.borrowerName} />
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{payment.borrowerName}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--mp-muted)]">Collected by {payment.collectorName}</p>
                  </div>
                </div>
                <p className="shrink-0 font-semibold tabular-nums text-[var(--foreground)]">{payment.amount}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--mp-muted)]">
                <span className="record-method">{payment.method}</span><LocalTimestamp value={payment.recordedAt} />
              </div>
            </article>
          </SwipeRow>
        ))}
        {payments.length === 0 ? <EmptyState action={{ href: "/collectors", label: "Check collectors" }} hint="Payments appear here after a collector scans a loan QR code and records one." title="No payments yet" /> : null}
      </div>
      <div className="overflow-x-auto">
        <table className="hidden w-full min-w-[720px] border-collapse text-left text-sm xl:table">
          <thead className="record-list-head">
            <tr>
              <th className="px-5 py-3">Borrower</th>
              <th className="px-5 py-3 text-right">Amount</th>
              <th className="px-5 py-3">Method</th>
              <th className="px-5 py-3">Collected at</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr className="record-list-row" key={payment.id}>
                <td className="w-full max-w-0 px-5 py-4">
                  <div className="flex min-w-40 items-center gap-3">
                    <RecordAvatar name={payment.borrowerName} />
                    <div className="min-w-0">
                      <p className="break-words font-semibold">{payment.borrowerName}</p>
                      <p className="break-words text-xs text-[var(--mp-muted)]">Collected by {payment.collectorName}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums">{payment.amount}</td>
                <td className="px-5 py-4"><span className="record-method">{payment.method}</span></td>
                <td className="whitespace-nowrap px-5 py-4 text-[var(--mp-muted)]"><LocalTimestamp value={payment.recordedAt} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end"><DeletePaymentButton onDeleted={onDeleted} paymentId={payment.id} /></div>
                </td>
              </tr>
            ))}
            {payments.length === 0 ? (
              <tr><td colSpan={5}><EmptyState action={{ href: "/collectors", label: "Check collectors" }} hint="Payments appear here after a collector scans a loan QR code and records one." title="No payments yet" /></td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
