"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Query } from "@/server/appwrite/server-client";
import { createBorrowerSearchText, createLoanSearchText } from "@/server/services/search-text-service";
import { createTenantDocument, deleteTenantDocument, listTenantDocuments, requireTenantDocument, updateTenantDocument } from "@/server/services/tenant-data-service";
import { createDocumentId, getRequiredLender, readOptional, readPhone, readRequired, readStatus } from "@/server/actions/lending-action-helpers";

export async function createBorrowerAction(
  _previousState: { error: string },
  formData: FormData,
): Promise<{ error: string }> {
  const lender = await getRequiredLender();
  const name = readOptional(formData, "name");
  const businessName = readOptional(formData, "business_name");
  const address = readOptional(formData, "address");
  const validationError = borrowerTextError(name, businessName, address);
  if (validationError) return { error: validationError };

  let contact: string;
  try {
    contact = readPhone(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Phone number is invalid." };
  }

  const borrowerId = createDocumentId("borrower");
  const now = new Date().toISOString();

  await createTenantDocument("borrowers", lender.id, borrowerId, {
    name,
    business_name: businessName,
    contact,
    address,
    search_text: createBorrowerSearchText({
      borrowerName: name,
      borrowerContact: contact,
      borrowerAddress: address,
    }),
    status: "active",
    created_at: now,
  });

  revalidatePath("/borrowers");
  redirect(`/borrowers/${borrowerId}`);
}

export async function updateBorrowerAction(formData: FormData) {
  const lender = await getRequiredLender();
  const borrowerId = readRequired(formData, "borrower_id");
  const contact = readPhone(formData);
  const address = readOptional(formData, "address");
  const name = readRequired(formData, "name");
  const businessName = readOptional(formData, "business_name");
  const validationError = borrowerTextError(name, businessName, address);
  if (validationError) throw new Error(validationError);

  await updateTenantDocument("borrowers", lender.id, borrowerId, {
    name,
    business_name: businessName,
    contact,
    address,
    search_text: createBorrowerSearchText({
      borrowerName: name,
      borrowerContact: contact,
      borrowerAddress: address,
    }),
    status: readStatus(formData),
  });
  await refreshBorrowerLoanSearchText(lender.id, borrowerId, name, contact, address);

  revalidatePath("/borrowers");
  revalidatePath(`/borrowers/${borrowerId}`);
  revalidatePath("/loans");
  revalidatePath("/dashboard/lender");
}

function borrowerTextError(name: string, businessName: string, address: string) {
  if (name.length < 2 || name.length > 100) return "Borrower name must be 2 to 100 characters.";
  if (businessName.length > 100) return "Business name must be 100 characters or fewer.";
  if (address.length > 200) return "Address must be 200 characters or fewer.";
  return "";
}

/** Deletes a borrower only when no loan refers to them, so loan and payment history stays. */
export async function deleteBorrowerAction(
  _previousState: { error: string },
  formData: FormData,
) {
  const lender = await getRequiredLender();
  const borrowerId = readRequired(formData, "borrower_id");
  await requireTenantDocument("borrowers", lender.id, borrowerId);
  const loans = await listTenantDocuments("loans", lender.id, [
    Query.equal("borrower_id", borrowerId),
    Query.limit(1),
    Query.select(["$id"]),
  ]);

  if (loans.documents.length > 0) {
    return {
      error:
        "This borrower has loans and can't be deleted. Edit them and set the status to Inactive instead.",
    };
  }

  await deleteTenantDocument("borrowers", lender.id, borrowerId);

  revalidatePath("/borrowers");
  revalidatePath("/dashboard/lender");
  redirect("/borrowers");
}

async function refreshBorrowerLoanSearchText(
  lenderId: string,
  borrowerId: string,
  borrowerName: string,
  borrowerContact: string,
  borrowerAddress: string,
) {
  const loans = await listTenantDocuments("loans", lenderId, [
    Query.equal("borrower_id", borrowerId),
    Query.limit(5000),
    Query.select(["$id", "search_text"]),
  ]);
  const searchText = createLoanSearchText({
    borrowerName,
    borrowerContact,
    borrowerAddress,
  });

  await Promise.all(
    loans.documents
      .filter((loan) => loan.search_text !== searchText)
      .map((loan) =>
        updateTenantDocument("loans", lenderId, loan.$id, {
          search_text: searchText,
        }),
      ),
  );
}
