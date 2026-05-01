import { Page, expect } from "@playwright/test";

export async function signInWithPassword(page: Page, email: string, password: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Login with Clerk" }).click();

  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/dashboard/);
}

