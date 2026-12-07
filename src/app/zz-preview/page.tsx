"use client";

import { useState } from "react";
import { BorrowersTable } from "@/features/borrowers/components/borrowers-table";
import { CollectorsTable } from "@/features/collectors/components/collectors-table";
import { LoanDetailsDialog } from "@/features/loans/components/loan-details-dialog";
import { PaymentsTable } from "@/features/payments/components/payments-table";
import { SmsWorkbench } from "@/features/sms/components/sms-workbench";

export default function Preview() {
  const [loanOpen, setLoanOpen] = useState(false);
  return (
    <main className="portal-content @container p-4">
      <BorrowersTable borrowers={[{ id: "b1", name: "Sample Borrower", businessName: "", contactInfo: "", addressInfo: "", status: "active", createdAt: "" }]} />
      <CollectorsTable collectors={[{ id: "c1", name: "Sample Collector", username: "sample1234", contactInfo: "", areaInfo: "", status: "active", createdAt: "" }] as never} />
      <PaymentsTable payments={[{ id: "p1", borrowerName: "Sample Payer", collectorName: "C", amount: "LKR 1", method: "cash", recordedAt: "2026-12-07T05:00:00.000Z" }] as never} />
      <button onClick={() => setLoanOpen(true)} type="button">Open loan</button>
      {loanOpen ? <LoanDetailsDialog loan={{ id: "l1", borrowerName: "Sample Loan", status: "active", amountValue: "1", interestRateValue: "0", dailyPaymentValue: "1", startDateInput: "2026-01-01", endDateInput: "2027-01-01" } as never} onClose={() => setLoanOpen(false)} /> : null}
      <SmsWorkbench
        management={{ account: { status: "active" }, activeSender: { id: "s1", senderId: "Sample" }, pendingRequest: null, latestRejectedRequest: null, templates: [{ id: "t1", name: "Reminder", message: "Hello" }] } as never}
        reporting={{ current: { remainingUnits: 10 }, history: [], batches: [] } as never}
        requestIds={{ all: "all-1", selected: "sel-1" }}
      />
    </main>
  );
}
