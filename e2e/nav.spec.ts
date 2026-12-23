import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

test("mobile menu closes after navigating, and on Back", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  const menu = page.locator("#mobile-nav");
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "Menu" }).click();
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(menu).toBeHidden();
  expect(errors).toEqual([]);
});
