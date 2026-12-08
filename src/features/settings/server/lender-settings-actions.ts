"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { appwriteServerConfig } from "@/server/appwrite/config";
import { databases, users } from "@/server/appwrite/server-client";
import { currencyOptions, normalizeCurrency } from "@/server/lib/currency";
import { clearAuthSession } from "@/server/services/auth-session-service";
import { getRequiredLender, readOptional, readPhone, readRequired } from "@/server/actions/lending-action-helpers";
import { normalizeOptionalPhoneNumber } from "@/shared/phone-number";

export type UpdateLenderProfileActionState = {
  status: "idle" | "error" | "success";
  message: string;
};

export type UpdateLenderPasswordActionState = {
  status: "idle" | "error" | "success";
  message: string;
};

export async function updateLenderProfileAction(formData: FormData) {
  const lender = await getRequiredLender();

  await databases.updateDocument({
    databaseId: appwriteServerConfig.databaseId,
    collectionId: appwriteServerConfig.collections.lenders,
    documentId: lender.id,
    data: {
      company_name: readRequired(formData, "company_name"),
      contact_info: JSON.stringify({
        phone: readPhone(formData),
        address: readOptional(formData, "address"),
      }),
      currency: normalizeCurrency(readOptional(formData, "currency")),
    },
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard/lender");
}

export async function updateLenderProfileFormAction(
  _previousState: UpdateLenderProfileActionState,
  formData: FormData,
): Promise<UpdateLenderProfileActionState> {
  await getRequiredLender();
  const companyName = readOptional(formData, "company_name");
  const address = readOptional(formData, "address");
  const currency = readOptional(formData, "currency");

  if (companyName.length < 2 || companyName.length > 100) {
    return { status: "error", message: "Company name must be 2 to 100 characters." };
  }
  if (address.length > 200) {
    return { status: "error", message: "Address must be 200 characters or fewer." };
  }
  if (!currencyOptions.some((option) => option.code === currency)) {
    return { status: "error", message: "Choose a supported currency." };
  }

  try {
    normalizeOptionalPhoneNumber(readOptional(formData, "phone"));
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Phone number is invalid.",
    };
  }

  await updateLenderProfileAction(formData);
  return { status: "success", message: "Profile saved." };
}

export async function updateLenderPasswordAction(
  formData: FormData,
): Promise<UpdateLenderPasswordActionState> {
  const lender = await getRequiredLender();
  const password = readRequired(formData, "password");
  const confirmPassword = readRequired(formData, "confirm_password");

  if (password.length < 8 || password.length > 128) {
    return {
      status: "error",
      message: "Password must be 8 to 128 characters.",
    };
  }

  if (password !== confirmPassword) {
    return {
      status: "error",
      message: "Password and confirmation do not match.",
    };
  }

  if (!lender.appwriteUserId) {
    return {
      status: "error",
      message: "This lender account cannot update its password.",
    };
  }

  try {
    await users.updatePassword({
      userId: lender.appwriteUserId,
      password,
    });
  } catch {
    return {
      status: "error",
      message: "Password could not be updated. Please try again.",
    };
  }

  try {
    await users.deleteSessions({ userId: lender.appwriteUserId });
  } catch {
    // Appwrite's password-change invalidation policy remains the primary guard.
  }

  await clearAuthSession();
  redirect(
    "/auth/login?status=success&message=Password+updated.+All+devices+were+signed+out.",
  );
}

export async function updateLenderPasswordFormAction(
  _previousState: UpdateLenderPasswordActionState,
  formData: FormData,
): Promise<UpdateLenderPasswordActionState> {
  return updateLenderPasswordAction(formData);
}
