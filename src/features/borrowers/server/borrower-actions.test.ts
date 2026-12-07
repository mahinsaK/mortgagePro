import { beforeEach, describe, expect, it, vi } from "vitest";
import { createBorrowerAction, deleteBorrowerAction } from "./borrower-actions";

const mocks = vi.hoisted(() => ({
  deleteTenantDocument: vi.fn(),
  createTenantDocument: vi.fn(),
  listTenantDocuments: vi.fn(),
  redirect: vi.fn(),
  requireTenantDocument: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/server/appwrite/server-client", async () => {
  const { Query } = await import("node-appwrite");
  return { Query };
});
vi.mock("@/server/services/search-text-service", () => ({
  createBorrowerSearchText: vi.fn(),
  createLoanSearchText: vi.fn(),
}));
vi.mock("@/server/services/tenant-data-service", () => ({
  createTenantDocument: mocks.createTenantDocument,
  deleteTenantDocument: mocks.deleteTenantDocument,
  listTenantDocuments: mocks.listTenantDocuments,
  requireTenantDocument: mocks.requireTenantDocument,
  updateTenantDocument: vi.fn(),
}));
vi.mock("@/server/actions/lending-action-helpers", () => ({
  createDocumentId: vi.fn(),
  getRequiredLender: vi.fn(async () => ({ id: "lender_1" })),
  readOptional: (formData: FormData, key: string) => String(formData.get(key) ?? "").trim(),
  readPhone: vi.fn(() => "0771234567"),
  readRequired: (formData: FormData, key: string) => String(formData.get(key)),
  readStatus: vi.fn(),
}));

function submit() {
  const formData = new FormData();
  formData.set("borrower_id", "borrower_1");
  return deleteBorrowerAction({ error: "" }, formData);
}

describe("deleteBorrowerAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deletes nothing when the borrower has a loan", async () => {
    mocks.listTenantDocuments.mockResolvedValue({ documents: [{ $id: "loan_1" }] });

    await expect(submit()).resolves.toEqual({
      error: expect.stringContaining("can't be deleted"),
    });
    expect(mocks.deleteTenantDocument).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("deletes only the borrower when there are no loans", async () => {
    mocks.listTenantDocuments.mockResolvedValue({ documents: [] });

    await submit();

    expect(mocks.deleteTenantDocument.mock.calls).toEqual([
      ["borrowers", "lender_1", "borrower_1"],
    ]);
    expect(mocks.redirect).toHaveBeenCalledWith("/borrowers");
  });

  it("checks that the borrower belongs to the lender first", async () => {
    mocks.requireTenantDocument.mockRejectedValue(new Error("Not found"));

    await expect(submit()).rejects.toThrow("Not found");
    expect(mocks.deleteTenantDocument).not.toHaveBeenCalled();
  });
});

describe("createBorrowerAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns a field error without saving an invalid borrower", async () => {
    const formData = new FormData();
    formData.set("name", "N");

    await expect(createBorrowerAction({ error: "" }, formData)).resolves.toEqual({
      error: "Borrower name must be 2 to 100 characters.",
    });
    expect(mocks.createTenantDocument).not.toHaveBeenCalled();
  });
});
