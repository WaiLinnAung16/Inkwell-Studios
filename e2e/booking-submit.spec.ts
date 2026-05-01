import { test, expect } from "@playwright/test";

test("submits booking request from booking form", async ({ page }) => {
  test.skip(
    !process.env.E2E_LOGIN_EMAIL || !process.env.E2E_LOGIN_PASSWORD,
    "Set login env vars and run auth setup first."
  );

  await page.goto("/dashboard?view=booking");

  await page.locator('select[name="designId"]').selectOption({ index: 1 });
  await page.locator('select[name="slotId"]').selectOption({ index: 1 });

  await page.getByRole("button", { name: /Submit Booking Request/i }).click();
  await expect(page.getByText(/Booking request submitted/i)).toBeVisible();
});

