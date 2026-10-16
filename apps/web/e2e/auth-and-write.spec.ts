import { expect, test } from "@playwright/test";

const password = "e2etestpass1";
const apiURL = process.env.PLAYWRIGHT_API_URL ?? "http://localhost:4000";

test.describe("auth and article draft flow", () => {
  test("register, save draft, profile drafts, continue writing", async ({ page }) => {
    const id = Date.now();
    const email = `e2e-${id}@example.com`;
    const displayName = `E2E User ${id}`;
    const draftTitle = `E2E Draft ${id}`;

    await page.goto("/register");
    await page.getByLabel("Display name").fill(displayName);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Send verification code" }).click();
    await expect(page.getByLabel("Verification code")).toBeVisible();

    const preview = await page.request.get(
      `${apiURL}/api/auth/email-verifications/preview?email=${encodeURIComponent(email)}`,
    );
    expect(preview.ok()).toBeTruthy();
    const { code } = (await preview.json()) as { code: string };
    await page.getByLabel("Verification code").fill(code);
    await page.getByRole("button", { name: "Create account" }).click();

    await page.waitForURL("**/write", { timeout: 20_000 });

    await page.getByPlaceholder("Title").fill(draftTitle);
    await page.getByRole("checkbox", { name: /structural/i }).check();
    await page.getByRole("button", { name: "Save draft" }).click();

    await page.waitForURL("**/articles/**", { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(draftTitle);

    await page.getByRole("link", { name: displayName }).click();
    await page.waitForURL("**/u/**");

    await expect(page.getByRole("heading", { name: "Drafts" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("link", { name: draftTitle })).toBeVisible();

    await page.getByRole("link", { name: "Continue writing" }).first().click();
    await page.waitForURL("**/write/edit/**");
    await expect(page.getByPlaceholder("Title")).toHaveValue(draftTitle);
  });

  test("login page shows sign in form", async ({ page }) => {
    await page.goto("/login?next=%2Fwrite");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });
});
