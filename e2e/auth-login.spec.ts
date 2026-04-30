import { test, expect } from "@playwright/test";

test("opens dashboard with authenticated storage state", async ({ page }) => {
  test.skip(
    !process.env.E2E_LOGIN_EMAIL || !process.env.E2E_LOGIN_PASSWORD,
    "Set login env vars and run auth setup first."
  );

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: /Client Dashboard/i })).toBeVisible();
});

