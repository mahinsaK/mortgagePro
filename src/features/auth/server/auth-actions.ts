"use server";

import { AppwriteException, type Models } from "node-appwrite";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  createAccountClient,
  createAdminAccountClient,
  databases,
  ID,
  users,
} from "@/server/appwrite/server-client";
import {
  clearAuthSession,
  getAuthSessionSecret,
  setAuthSessionSecret,
} from "@/server/services/auth-session-service";
import { AuthController } from "@/features/auth/domain/controller";
import {
  findActiveLenderByAppwriteUserId,
  revokeAppwriteSessionBestEffort,
} from "@/server/services/lender-login-service";
import {
  clearAuthenticationIdentityLimit,
  consumeAuthenticationAttempt,
  RATE_LIMITED_MESSAGE,
} from "@/server/services/authentication-rate-limit-service";
import { recordSecurityEvent } from "@/server/services/security-event-service";
import { appwriteServerConfig } from "@/server/appwrite/config";
import { normalizeRequiredPhoneNumber } from "@/shared/phone-number";

const authController = new AuthController();

export async function loginAction(formData: FormData) {
  const result = authController.login(formDataToRecord(formData));

  if (!result.ok || !result.data) {
    redirectWithAuthStatus("/auth/login", "error", result.error ?? "Login failed.");
  }

  const requestHeaders = await headers();
  let rateLimit;

  try {
    rateLimit = await consumeAuthenticationAttempt({
      flow: "lender_login",
      identity: result.data.email,
      headers: requestHeaders,
    });
  } catch {
    await recordSecurityEvent({
      eventType: "lender_login_error",
      outcome: "error",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit_unavailable",
    });
    redirect("/auth/unavailable");
  }

  if (!rateLimit.allowed) {
    await recordSecurityEvent({
      eventType: "lender_login_blocked",
      outcome: "blocked",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit",
    });
    redirectWithAuthStatus("/auth/login", "error", RATE_LIMITED_MESSAGE);
  }

  let session: Models.Session;

  try {
    session = await createAdminAccountClient().createEmailPasswordSession({
      email: result.data.email,
      password: result.data.password,
    });
  } catch (error) {
    if (!isRejectedLogin(error)) {
      await recordSecurityEvent({
        eventType: "lender_login_error",
        outcome: "error",
        principalType: "lender",
        principalIdentifier: result.data.email,
        headers: requestHeaders,
        reasonCode: "authentication_unavailable",
      });
      redirect("/auth/unavailable");
    }

    await recordSecurityEvent({
      eventType: "lender_login_failure",
      outcome: "failure",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "invalid_credentials",
    });
    redirectWithAuthStatus(
      "/auth/login",
      "error",
      "Email or password is incorrect.",
    );
  }

  if (!session.secret) {
    await revokeAppwriteSessionBestEffort(session);
    await recordSecurityEvent({
      eventType: "lender_login_error",
      outcome: "error",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "missing_session_secret",
    });
    redirect("/auth/unavailable");
  }

  let lender;

  try {
    lender = await findActiveLenderByAppwriteUserId(session.userId);
  } catch {
    await revokeAppwriteSessionBestEffort(session);
    await recordSecurityEvent({
      eventType: "lender_login_error",
      outcome: "error",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "lender_lookup_unavailable",
    });
    redirect("/auth/unavailable");
  }

  if (!lender) {
    await revokeAppwriteSessionBestEffort(session);
    await recordSecurityEvent({
      eventType: "lender_login_denied",
      outcome: "denied",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "inactive_or_missing_lender",
    });
    redirectWithAuthStatus(
      "/auth/login",
      "error",
      "No active lender profile is linked to this account.",
    );
  }

  try {
    await setAuthSessionSecret(session.secret, session.expire);
  } catch {
    await revokeAppwriteSessionBestEffort(session);
    await recordSecurityEvent({
      eventType: "lender_login_error",
      outcome: "error",
      principalType: "lender",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "session_storage_failed",
    });
    redirect("/auth/unavailable");
  }

  await clearAuthenticationIdentityLimit("lender_login", result.data.email);
  await recordSecurityEvent({
    eventType: "lender_login_success",
    outcome: "success",
    principalType: "lender",
    principalIdentifier: result.data.email,
    lenderId: lender.$id,
    headers: requestHeaders,
  });

  redirect("/dashboard/lender");
}

export async function registerLenderAction(formData: FormData) {
  const result = authController.registerLender(formDataToRecord(formData));

  if (!result.ok || !result.data) {
    redirectWithAuthStatus(
      "/auth/register",
      "error",
      result.error ?? "Registration failed.",
    );
  }

  const password = result.data.password;
  const confirmPassword = readRequired(formData, "confirmPassword");
  const address = readOptional(formData, "address");

  if (result.data.companyName.length < 2 || result.data.companyName.length > 100) {
    redirectWithAuthStatus("/auth/register", "error", "Company name must be 2 to 100 characters.");
  }

  if (result.data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.data.email)) {
    redirectWithAuthStatus("/auth/register", "error", "Enter a valid business email address.");
  }

  if (address.length > 200) {
    redirectWithAuthStatus("/auth/register", "error", "Business address must be 200 characters or fewer.");
  }

  if (password.length < 8 || password.length > 128) {
    redirectWithAuthStatus(
      "/auth/register",
      "error",
      "Password must be 8 to 128 characters.",
    );
  }

  if (password !== confirmPassword) {
    redirectWithAuthStatus(
      "/auth/register",
      "error",
      "Password and confirmation do not match.",
    );
  }

  let phone: string;
  try {
    phone = normalizeRequiredPhoneNumber(readOptional(formData, "phone"), "Contact phone");
  } catch (error) {
    redirectWithAuthStatus(
      "/auth/register",
      "error",
      error instanceof Error ? error.message : "Phone number is invalid.",
    );
  }

  const requestHeaders = await headers();
  let rateLimit;

  try {
    rateLimit = await consumeAuthenticationAttempt({
      flow: "registration",
      headers: requestHeaders,
    });
  } catch {
    await recordSecurityEvent({
      eventType: "lender_registration_error",
      outcome: "error",
      principalType: "anonymous",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit_unavailable",
    });
    redirect("/auth/unavailable");
  }

  if (!rateLimit.allowed) {
    await recordSecurityEvent({
      eventType: "lender_registration_blocked",
      outcome: "blocked",
      principalType: "anonymous",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit",
    });
    redirectWithAuthStatus("/auth/register", "error", RATE_LIMITED_MESSAGE);
  }

  let user: Models.User<Models.Preferences> | null = null;

  try {
    user = await users.create({
      userId: ID.unique(),
      email: result.data.email,
      password,
      name: result.data.companyName,
    });

    await databases.createDocument({
      databaseId: appwriteServerConfig.databaseId,
      collectionId: appwriteServerConfig.collections.lenders,
      documentId: ID.unique(),
      data: {
        appwrite_user_id: user.$id,
        company_name: result.data.companyName,
        email: result.data.email,
        contact_info: JSON.stringify({
          phone,
          address,
        }),
        status: "inactive",
        currency: "LKR",
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (user) {
      try {
        await users.delete({ userId: user.$id });
      } catch {
        // Registration cleanup is best effort and must not expose account details.
      }
    }

    redirectWithAuthStatus(
      "/auth/register",
      "error",
      getAppwriteMessage(error, "Could not create lender account."),
    );
  }

  await recordSecurityEvent({
    eventType: "lender_registration_success",
    outcome: "success",
    principalType: "lender",
    principalIdentifier: result.data.email,
    headers: requestHeaders,
  });
  redirectWithAuthStatus(
    "/auth/register?request=received",
    "success",
    "Registration received. Your account is awaiting approval.",
  );
}

export async function requestPasswordResetAction(formData: FormData) {
  const result = authController.requestPasswordReset(formDataToRecord(formData));

  if (!result.ok || !result.data) {
    redirectWithAuthStatus(
      "/auth/password-reset",
      "error",
      result.error ?? "Password reset failed.",
    );
  }

  const requestHeaders = await headers();
  let rateLimit;

  try {
    rateLimit = await consumeAuthenticationAttempt({
      flow: "password_reset",
      identity: result.data.email,
      headers: requestHeaders,
    });
  } catch {
    await recordSecurityEvent({
      eventType: "password_reset_error",
      outcome: "error",
      principalType: "anonymous",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit_unavailable",
    });
    redirect("/auth/unavailable");
  }

  if (!rateLimit.allowed) {
    await recordSecurityEvent({
      eventType: "password_reset_blocked",
      outcome: "blocked",
      principalType: "anonymous",
      principalIdentifier: result.data.email,
      headers: requestHeaders,
      reasonCode: "rate_limit",
    });
    redirectWithAuthStatus(
      "/auth/password-reset",
      "success",
      "If that email exists, a reset link has been sent.",
    );
  }

  try {
    await createAccountClient().createRecovery({
      email: result.data.email,
      url: `${await getRequestOrigin()}/auth/password-reset`,
    });
  } catch {
    // Keep the same user-facing response so the page does not reveal accounts.
  }

  await recordSecurityEvent({
    eventType: "password_reset_requested",
    outcome: "success",
    principalType: "anonymous",
    principalIdentifier: result.data.email,
    headers: requestHeaders,
  });

  redirectWithAuthStatus(
    "/auth/password-reset",
    "success",
    "If that email exists, a reset link has been sent.",
  );
}

export async function completePasswordResetAction(formData: FormData) {
  const userId = readRequired(formData, "userId");
  const secret = readRequired(formData, "secret");
  const password = readRequired(formData, "password");
  const confirmPassword = readRequired(formData, "confirmPassword");

  if (password.length < 8) {
    redirectWithAuthStatus(
      `/auth/password-reset?userId=${encodeURIComponent(userId)}&secret=${encodeURIComponent(secret)}`,
      "error",
      "Password must be at least 8 characters.",
    );
  }

  if (password !== confirmPassword) {
    redirectWithAuthStatus(
      `/auth/password-reset?userId=${encodeURIComponent(userId)}&secret=${encodeURIComponent(secret)}`,
      "error",
      "Password and confirmation do not match.",
    );
  }

  try {
    await createAccountClient().updateRecovery({
      userId,
      secret,
      password,
    });
  } catch (error) {
    redirectWithAuthStatus(
      "/auth/password-reset",
      "error",
      getAppwriteMessage(error, "Could not reset password."),
    );
  }

  try {
    await users.deleteSessions({ userId });
  } catch {
    // Appwrite's password-change invalidation policy remains the primary guard.
  }

  redirectWithAuthStatus(
    "/auth/login",
    "success",
    "Password updated. Sign in with your new password.",
  );
}

export async function logoutAction() {
  const session = await getAuthSessionSecret();

  if (session) {
    try {
      await createAccountClient(session).deleteSession({ sessionId: "current" });
    } catch {
      // The cookie still needs to be removed if Appwrite already expired it.
    }
  }

  await clearAuthSession();
  redirect("/auth/login");
}

export async function logoutAllLenderDevicesAction() {
  const session = await getAuthSessionSecret();
  let allSessionsClosed = true;

  if (session) {
    try {
      await createAccountClient(session).deleteSessions();
    } catch {
      allSessionsClosed = false;
    }
  }

  await clearAuthSession();
  redirectWithAuthStatus(
    "/auth/login",
    allSessionsClosed ? "success" : "error",
    allSessionsClosed
      ? "All devices were signed out."
      : "This device was signed out, but other sessions could not be closed. Try again after signing in.",
  );
}

function formDataToRecord(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function readRequired(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();

  if (!value) {
    throw new Error(`${key} is required.`);
  }

  return value;
}

function readOptional(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function getRequestOrigin() {
  const headersList = await headers();
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = headersList.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

function redirectWithAuthStatus(
  path: string,
  status: "error" | "success",
  message: string,
): never {
  const separator = path.includes("?") ? "&" : "?";
  redirect(
    `${path}${separator}status=${status}&message=${encodeURIComponent(message)}`,
  );
}

function getAppwriteMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

function isRejectedLogin(error: unknown) {
  return (
    error instanceof AppwriteException &&
    error.code === 401 &&
    ["user_invalid_credentials", "user_blocked", "user_unauthorized"].includes(
      error.type,
    )
  );
}
