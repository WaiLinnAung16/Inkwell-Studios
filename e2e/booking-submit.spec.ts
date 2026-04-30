import { test, expect } from "@playwright/test";

test("submits booking request from booking form", async ({ page }) => {
  test.skip(
    !process.env.E2E_LOGIN_EMAIL || !process.env.E2E_LOGIN_PASSWORD,
    "Set login env vars and run auth setup first."
  );

  await page.goto("/dashboard?view=booking");

  await page
    .locator("select")
    .first()
    .selectOption({ label: /FL-001 - Midnight Panther/i });

  await page
    .locator("select")
    .nth(1)
    .selectOption({ label: /available/i });

  await page.getByRole("button", { name: /Submit Booking Request/i }).click();
  await expect(page.getByText(/Booking request submitted/i)).toBeVisible();
});

