import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  deviceType: undefined as string | undefined,
  redirect: vi.fn(),
  requireActiveCollectorPrincipal: vi.fn(),
  resolvePrimaryLender: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "user-agent": "test-agent" })),
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/server", () => ({
  userAgentFromString: vi.fn(() => ({
    device: { type: mocks.deviceType },
  })),
}));
vi.mock("@/server/services/collector-auth-service", () => ({
  requireActiveCollectorPrincipal: mocks.requireActiveCollectorPrincipal,
}));
vi.mock("@/server/services/lender-service", () => ({
  resolvePrimaryLender: mocks.resolvePrimaryLender,
}));

import Home from "./page";

describe("home session routing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deviceType = undefined;
    mocks.requireActiveCollectorPrincipal.mockResolvedValue(null);
    mocks.resolvePrimaryLender.mockResolvedValue({ status: "anonymous" });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });
  });

  it("opens lender login for an anonymous desktop browser", async () => {
    await expect(Home()).rejects.toThrow("redirect:/auth/login");
    expect(mocks.requireActiveCollectorPrincipal).not.toHaveBeenCalled();
  });

  it("opens lender login for an anonymous mobile visitor", async () => {
    mocks.deviceType = "mobile";

    await expect(Home()).rejects.toThrow("redirect:/auth/login");
  });

  it("opens lender login for an anonymous tablet visitor", async () => {
    mocks.deviceType = "tablet";

    await expect(Home()).rejects.toThrow("redirect:/auth/login");
  });

  it("opens the scanner for an existing collector session on mobile", async () => {
    mocks.deviceType = "mobile";
    mocks.requireActiveCollectorPrincipal.mockResolvedValue({
      collectorId: "collector_one",
    });

    await expect(Home()).rejects.toThrow("redirect:/collector/scan");
    expect(mocks.resolvePrimaryLender).not.toHaveBeenCalled();
  });

  it("opens the lender dashboard for an existing lender session on mobile", async () => {
    mocks.deviceType = "mobile";
    mocks.resolvePrimaryLender.mockResolvedValue({
      status: "authenticated",
      lender: { id: "lender_one" },
    });

    await expect(Home()).rejects.toThrow("redirect:/dashboard/lender");
  });

  it("clears invalid lender sessions at the root route", async () => {
    mocks.resolvePrimaryLender.mockResolvedValue({ status: "invalid" });

    await expect(Home()).rejects.toThrow("redirect:/auth/session/clear");
  });

  it("opens the unavailable page when lender authentication is unavailable", async () => {
    mocks.resolvePrimaryLender.mockResolvedValue({ status: "unavailable" });

    await expect(Home()).rejects.toThrow("redirect:/auth/unavailable");
  });
});
