import { describe, expect, it } from "vitest";
import { colomboToday, isPastEndDate } from "../loan-dates";

const loan = { endDate: "2026-03-10T00:00:00.000+00:00", remainingAmount: 10, status: "active" };

describe("loan dates", () => {
  it("uses the Colombo day, which starts before the UTC day", () => {
    expect(colomboToday(new Date("2026-03-10T18:29:00.000Z"))).toBe("2026-03-10");
    expect(colomboToday(new Date("2026-03-10T18:31:00.000Z"))).toBe("2026-03-11");
  });

  it("marks a loan past its end date only from the next day", () => {
    expect(isPastEndDate(loan, "2026-03-10")).toBe(false);
    expect(isPastEndDate(loan, "2026-03-11")).toBe(true);
  });

  it("ignores finished, cancelled and fully paid loans", () => {
    expect(isPastEndDate({ ...loan, status: "completed" }, "2026-04-01")).toBe(false);
    expect(isPastEndDate({ ...loan, status: "cancelled" }, "2026-04-01")).toBe(false);
    expect(isPastEndDate({ ...loan, remainingAmount: 0 }, "2026-04-01")).toBe(false);
  });
});
