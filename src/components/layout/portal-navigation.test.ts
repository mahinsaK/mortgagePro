import { describe, expect, it } from "vitest";
import { findSection } from "./portal-navigation";

describe("findSection", () => {
  it.each([
    ["/payments", "Payments"],
    ["/payments/daily", "Daily collections"],
    ["/borrowers/borrower_1", "Borrowers"],
    ["/settings", "Settings"],
  ])("labels %s as %s", (pathname, label) => {
    expect(findSection(pathname)?.label).toBe(label);
  });

  it("does not match a path that only shares a prefix", () => {
    expect(findSection("/loans-archive")).toBeUndefined();
  });
});
