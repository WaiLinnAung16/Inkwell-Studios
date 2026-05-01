import { expect, test } from "@playwright/test";

test("shows landing page call-to-action for signed-out visitors", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /Your portal for bookings, flash, and studio updates/i,
    })
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Login with Clerk" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Login" }).first()).toBeVisible();
});
