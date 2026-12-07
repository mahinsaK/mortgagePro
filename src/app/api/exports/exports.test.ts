import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getBorrowersExportData: vi.fn(),
  getPaymentsExportData: vi.fn(),
}));

vi.mock("@/server/services/lending-service", () => mocks);

import { GET as exportBorrowers } from "./borrowers/route";
import { GET as exportPayments } from "./payments/route";

const range = "?start=2026-01-01&end=2026-01-31";

describe("CSV exports", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects signed-out requests instead of returning an empty file", async () => {
    mocks.getBorrowersExportData.mockResolvedValue({ borrowers: [], lender: null });
    mocks.getPaymentsExportData.mockResolvedValue({ lender: null, payments: [] });

    const borrowers = await exportBorrowers(new Request(`http://test/${range}`));
    const payments = await exportPayments(new Request(`http://test/${range}`));

    expect(borrowers.status).toBe(401);
    expect(payments.status).toBe(401);
  });

  it("includes the collection timestamp in the payment ledger", async () => {
    mocks.getPaymentsExportData.mockResolvedValue({
      lender: { currency: "LKR" },
      payments: [{
        amount: "LKR 500.00",
        amountValue: 500,
        borrowerName: "Sample borrower",
        collectorName: "Sample collector",
        id: "payment_one",
        loanId: "loan_one",
        method: "cash",
        rawDate: "2026-01-02",
        recordedAt: "2026-01-02T04:30:00.000Z",
      }],
    });

    const response = await exportPayments(new Request(`http://test/${range}`));
    const [header, row] = (await response.text()).split("\n");

    expect(header).toBe("payment_id,date,collected_at,borrower,loan_id,collector,amount,method");
    expect(row).toContain("2026-01-02T04:30:00.000Z");
  });
});
