import { AppwriteException } from "node-appwrite";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  accountDeleteSession: vi.fn(),
  accountDeleteSessions: vi.fn(),
  adminCreateSession: vi.fn(),
  clearAuthSession: vi.fn(),
  clearIdentityLimit: vi.fn(),
  consumeAuthAttempt: vi.fn(),
  createDocument: vi.fn(),
  getAuthSessionSecret: vi.fn(),
  listDocuments: vi.fn(),
  redirect: vi.fn(),
  recordSecurityEvent: vi.fn(),
  setAuthSessionSecret: vi.fn(),
  userCreateSession: vi.fn(),
  userCreate: vi.fn(),
  userDelete: vi.fn(),
  userDeleteSession: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/server/appwrite/config", () => ({
  appwriteServerConfig: {
    databaseId: "database",
    collections: { lenders: "lenders" },
  },
}));
vi.mock("@/server/appwrite/server-client", async () => {
  const { ID, Query } = await import("node-appwrite");
  return {
    createAccountClient: vi.fn(() => ({
      deleteSession: mocks.accountDeleteSession,
      deleteSessions: mocks.accountDeleteSessions,
    })),
    createAdminAccountClient: vi.fn(() => ({
      createEmailPasswordSession: mocks.adminCreateSession,
    })),
    databases: {
      createDocument: mocks.createDocument,
      listDocuments: mocks.listDocuments,
    },
    ID,
    Query,
    users: {
      create: mocks.userCreate,
      createSession: mocks.userCreateSession,
      delete: mocks.userDelete,
      deleteSession: mocks.userDeleteSession,
    },
  };
});
vi.mock("@/server/services/auth-session-service", () => ({
  clearAuthSession: mocks.clearAuthSession,
  getAuthSessionSecret: mocks.getAuthSessionSecret,
  setAuthSessionSecret: mocks.setAuthSessionSecret,
}));
vi.mock("@/server/services/authentication-rate-limit-service", () => ({
  clearAuthenticationIdentityLimit: mocks.clearIdentityLimit,
  consumeAuthenticationAttempt: mocks.consumeAuthAttempt,
  RATE_LIMITED_MESSAGE: "Too many sign-in attempts. Please wait and try again.",
}));
vi.mock("@/server/services/security-event-service", () => ({
  recordSecurityEvent: mocks.recordSecurityEvent,
}));

import {
  loginAction,
  logoutAllLenderDevicesAction,
  logoutAction,
  registerLenderAction,
} from "../auth-actions";

const createdSession = {
  $id: "session_A",
  userId: "user_A",
  secret: "session-secret",
  expire: "2030-01-02T03:04:05.000Z",
};

function loginForm() {
  const formData = new FormData();
  formData.set("email", "owner@example.test");
  formData.set("password", "Password123!");
  return formData;
}

function registrationForm() {
  const formData = new FormData();
  formData.set("companyName", "Pilot Lending");
  formData.set("email", "pilot@example.test");
  formData.set("phone", "+94 77 123 4567");
  formData.set("address", "Test address");
  formData.set("password", "Password123!");
  formData.set("confirmPassword", "Password123!");
  return formData;
}

describe("lender session actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });
    mocks.adminCreateSession.mockResolvedValue(createdSession);
    mocks.listDocuments.mockResolvedValue({ documents: [{ $id: "lender_A" }] });
    mocks.consumeAuthAttempt.mockResolvedValue({ allowed: true });
    mocks.userCreate.mockResolvedValue({ $id: "user_new" });
    mocks.createDocument.mockResolvedValue({ $id: "lender_new" });
  });

  it("stores the single session returned by Appwrite login", async () => {
    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/dashboard/lender",
    );

    expect(mocks.adminCreateSession).toHaveBeenCalledTimes(1);
    expect(mocks.userCreateSession).not.toHaveBeenCalled();
    expect(mocks.setAuthSessionSecret).toHaveBeenCalledWith(
      "session-secret",
      "2030-01-02T03:04:05.000Z",
    );
    expect(mocks.userDeleteSession).not.toHaveBeenCalled();
    expect(mocks.clearIdentityLimit).toHaveBeenCalledWith(
      "lender_login",
      "owner@example.test",
    );
    expect(mocks.recordSecurityEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: "lender_login_success",
        outcome: "success",
        lenderId: "lender_A",
      }),
    );
  });

  it("does not call Appwrite Auth after the lender limit is reached", async () => {
    mocks.consumeAuthAttempt.mockResolvedValue({ allowed: false });

    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/auth/login?status=error",
    );

    expect(mocks.adminCreateSession).not.toHaveBeenCalled();
    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
    expect(mocks.recordSecurityEvent).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: "lender_login_blocked" }),
    );
  });

  it("revokes the new session when no active lender is linked", async () => {
    mocks.listDocuments.mockResolvedValue({ documents: [] });

    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/auth/login?status=error",
    );

    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
    expect(mocks.userDeleteSession).toHaveBeenCalledWith({
      userId: "user_A",
      sessionId: "session_A",
    });
  });

  it("revokes the new session when the browser cookie cannot be stored", async () => {
    mocks.setAuthSessionSecret.mockRejectedValue(new Error("cookie failure"));

    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/auth/unavailable",
    );
    expect(mocks.userDeleteSession).toHaveBeenCalledWith({
      userId: "user_A",
      sessionId: "session_A",
    });
  });

  it("does not create a cookie for rejected credentials", async () => {
    mocks.adminCreateSession.mockRejectedValue(
      new AppwriteException(
        "Invalid credentials",
        401,
        "user_invalid_credentials",
      ),
    );

    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/auth/login?status=error",
    );
    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
    expect(mocks.userDeleteSession).not.toHaveBeenCalled();
  });

  it("preserves the distinction between login rejection and an outage", async () => {
    mocks.adminCreateSession.mockRejectedValue(
      new AppwriteException("Unavailable", 503, "general_server_error"),
    );

    await expect(loginAction(loginForm())).rejects.toThrow(
      "redirect:/auth/unavailable",
    );
    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
  });

  it("always clears the browser cookie when logout revocation fails", async () => {
    mocks.getAuthSessionSecret.mockResolvedValue("expired-session");
    mocks.accountDeleteSession.mockRejectedValue(
      new AppwriteException("Invalid session", 401, "user_unauthorized"),
    );

    await expect(logoutAction()).rejects.toThrow("redirect:/auth/login");
    expect(mocks.clearAuthSession).toHaveBeenCalledTimes(1);
  });

  it("revokes every lender session only when explicitly requested", async () => {
    mocks.getAuthSessionSecret.mockResolvedValue("valid-session");

    await expect(logoutAllLenderDevicesAction()).rejects.toThrow(
      "redirect:/auth/login?status=success",
    );

    expect(mocks.accountDeleteSessions).toHaveBeenCalledTimes(1);
    expect(mocks.accountDeleteSession).not.toHaveBeenCalled();
    expect(mocks.clearAuthSession).toHaveBeenCalledTimes(1);
  });

  it("registers a lender as inactive without creating a session", async () => {
    await expect(registerLenderAction(registrationForm())).rejects.toThrow(
      "redirect:/auth/register?request=received&status=success",
    );

    expect(mocks.createDocument).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          appwrite_user_id: "user_new",
          status: "inactive",
          currency: "LKR",
        }),
      }),
    );
    expect(mocks.userCreateSession).not.toHaveBeenCalled();
    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
    expect(mocks.redirect).toHaveBeenCalledWith(
      expect.stringContaining("account%20is%20awaiting%20approval"),
    );
  });

  it("rejects an invalid contact phone before creating an account", async () => {
    const formData = registrationForm();
    formData.set("phone", "123");

    await expect(registerLenderAction(formData)).rejects.toThrow(
      "redirect:/auth/register?status=error",
    );
    expect(mocks.userCreate).not.toHaveBeenCalled();
  });

  it("removes the Appwrite user when lender profile creation fails", async () => {
    mocks.createDocument.mockRejectedValue(new Error("document failure"));

    await expect(registerLenderAction(registrationForm())).rejects.toThrow(
      "redirect:/auth/register?status=error",
    );

    expect(mocks.userDelete).toHaveBeenCalledWith({ userId: "user_new" });
    expect(mocks.userCreateSession).not.toHaveBeenCalled();
  });

  it("keeps the registration error generic when account cleanup fails", async () => {
    mocks.createDocument.mockRejectedValue(new Error("document failure"));
    mocks.userDelete.mockRejectedValue(new Error("cleanup failure"));

    await expect(registerLenderAction(registrationForm())).rejects.toThrow(
      "redirect:/auth/register?status=error",
    );
    expect(mocks.setAuthSessionSecret).not.toHaveBeenCalled();
  });
});
