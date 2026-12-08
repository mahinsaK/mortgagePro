import { expect, test } from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  expectNoSeriousAccessibilityViolations,
} from "./helpers";

test.describe("public authentication surfaces", () => {
  test("@public @critical lender login is accessible and responsive", async ({
    page,
  }) => {
    await page.goto("/auth/login");

    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Continue with Google" }),
    ).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Show password" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAccessibilityViolations(page);
  });

  test("@public registration explains the approval workflow", async ({ page }) => {
    await page.goto("/auth/register");

    await expect(
      page.getByRole("heading", { name: "Request lender access" }),
    ).toBeVisible();
    await expect(page.getByLabel("Company name")).toBeVisible();
    await expect(page.getByLabel("Business email")).toBeVisible();
    await expect(page.getByText(/reviewed and approved/i)).toBeVisible();
    await expect(page.getByRole("link", { name: "Collector sign in" })).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAccessibilityViolations(page);
  });

  test("@public sign-in routes lead to the correct workspace", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/auth\/login$/);

    await page.getByRole("link", { name: "Collector sign in" }).click();
    await expect(page).toHaveURL(/\/collector\/login$/);
    await expect(page.getByRole("heading", { name: "Sign in to collect" })).toBeVisible();

    await page.getByRole("link", { name: "Lender login" }).click();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test("@public protected workspaces use their own sign-in routes", async ({ page }) => {
    await page.goto("/dashboard/lender");
    await expect(page).toHaveURL(/\/auth\/login$/);

    await page.goto("/collector/scan");
    await expect(page).toHaveURL(/\/collector\/login$/);
  });

  test("@public @critical collector login is accessible and responsive", async ({
    page,
  }) => {
    await page.goto("/collector/login");

    await expect(
      page.getByRole("heading", { name: "Sign in to collect" }),
    ).toBeVisible();
    await expect(page.getByLabel("Username")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAccessibilityViolations(page);
  });

  test("@public @critical root shows the lender landing page", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Your lending operation, in clear view." })).toBeVisible();
    await expect(page.getByRole("link", { name: /Request lender access/ }).first()).toHaveAttribute("href", "/auth/register");
    await page.getByText("Who is MortgagePro for?").click();
    await expect(page.getByText("MortgagePro is built for lenders managing borrowers")).toBeVisible();
    const mobileMenu = page.getByText("Menu", { exact: true });
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click();
      await expect(page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Request access" })).toBeVisible();
    }
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAccessibilityViolations(page);
  });

  test("@public landing motion respects reduced-motion preference", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "One browser is enough for the motion preference check");

    await page.goto("/");
    await expect.poll(() => page.locator(".landing-preview").evaluate((element) => getComputedStyle(element).animationName)).not.toBe("none");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(page.locator(".landing-preview")).toBeVisible();
    expect(await page.locator(".landing-preview").evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
    expect(await page.locator(".landing-mesh span").first().evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
  });

  test("@public mobile inputs use a zoom-safe font size", async ({ page }, testInfo) => {
    test.skip(
      !["iphone-critical", "android-critical"].includes(testInfo.project.name),
      "Mobile-only assertion",
    );
    await page.goto("/collector/login");

    const fontSize = await page.getByLabel("Username").evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
    expect(fontSize).toBeGreaterThanOrEqual(16);
  });

  test("@public public entry pages fit supported responsive widths", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "Viewport matrix runs once in Chromium",
    );

    for (const width of [320, 375, 390, 430, 480, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({
        height: width >= 1280 ? 960 : 844,
        width,
      });

      for (const route of [
        "/",
        "/auth/login",
        "/auth/register",
        "/auth/password-reset",
        "/collector/login",
      ]) {
        await page.goto(route);
        await expectNoHorizontalOverflow(page);
      }

      await page.goto("/auth/login");
      const overviewHeading = page.getByRole("heading", {
        name: "Keep your lending operations in view.",
      });
      const collectorShortcut = page.getByRole("link", { name: "Collector sign in" });
      if (width >= 1024) {
        await expect(overviewHeading).toBeVisible();
      } else {
        await expect(overviewHeading).toBeHidden();
      }
      await expect(collectorShortcut).toBeVisible();
    }
  });
});
