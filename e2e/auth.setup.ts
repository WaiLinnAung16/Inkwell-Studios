import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

test("authenticate and save storage state", async ({ page }) => {
  const email = process.env.E2E_LOGIN_EMAIL;
  const password = process.env.E2E_LOGIN_PASSWORD;

  test.skip(!email || !password, "Set E2E_LOGIN_EMAIL and E2E_LOGIN_PASSWORD to run auth setup.");

  await page.goto("/");
  await page.getByRole("button", { name: "Login with Clerk" }).click();
  await page.getByRole("textbox", { name: "Email address" }).fill(email!);
  await page.getByRole("textbox", { name: "Password" }).fill(password!);
  await page.getByRole("button", { name: "Continue" }).click();

  const otpField = page.getByRole("textbox", { name: /Enter verification code/i });
  if (await otpField.isVisible().catch(() => false)) {
    const otpCode = process.env.E2E_OTP_CODE;
    test.skip(!otpCode, "OTP required. Set E2E_OTP_CODE before running auth setup.");
    await otpField.fill(otpCode!);
    await page.getByRole("button", { name: "Continue" }).click();
  }

  await expect(page).toHaveURL(/\/dashboard/);

  const authDir = path.resolve("playwright/.auth");
  fs.mkdirSync(authDir, { recursive: true });
  await page.context().storageState({ path: path.join(authDir, "user.json") });
});

