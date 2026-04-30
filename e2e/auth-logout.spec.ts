import { test, expect } from "@playwright/test";

test("signs user out from dashboard", async ({ page }) => {
  test.skip(
    !process.env.E2E_LOGIN_EMAIL || !process.env.E2E_LOGIN_PASSWORD,
    "Set login env vars and run auth setup first."
  );

  await page.goto("/dashboard");
  await page.getByRole("button", { name: /open user menu/i }).click();
  await page.getByRole("menuitem", { name: /sign out/i }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: /log in/i })).toBeVisible();
});

