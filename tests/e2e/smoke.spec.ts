import { test, expect } from "@playwright/test";

test("landing page loads and navigates to gate scanner", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Free QR Entry Passes/i })).toBeVisible();
  await page.getByRole("link", { name: /Open Gate Scanner/i }).click();
  await expect(page).toHaveURL(/\/gate/);
  await expect(page.getByRole("heading", { name: /Join Gate Scanner/i })).toBeVisible();
});
