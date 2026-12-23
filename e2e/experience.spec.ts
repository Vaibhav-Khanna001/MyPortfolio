import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("area filter shows only matching work items", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/experience");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const items = page.locator("[data-work-item]");
  const total = await items.count();
  // The filter applies inside a view transition, a frame after the click: assert the outcome, not the click.
  await page.getByRole("radio", { name: "Database" }).click();
  await expect(page.getByRole("radio", { name: "Database" })).toBeChecked();
  await expect(items).not.toHaveCount(total);
  for (const area of await items.locator("[data-area]").allTextContents()) expect(area).toBe("Database");
  await page.getByRole("radio", { name: "All" }).click();
  await expect(items).toHaveCount(total);
  expect(errors).toEqual([]);
});

test("every layer pin links to a work item on the page", async ({ page }) => {
  await page.goto("/experience");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const pins = page.getByRole("link", { name: /^\d{2} / });
  expect(await pins.count()).toBeGreaterThan(4);
  for (const href of await pins.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    await expect(page.locator(href!)).toHaveCount(1);
  }
  await page.getByRole("link", { name: /^02 / }).first().click();
  await expect(page).toHaveURL(/#work-/);
});
