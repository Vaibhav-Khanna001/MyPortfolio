import { expect, test } from "@playwright/test";

test("a page chunk that fails to load shows a recoverable error inside the site shell", async ({ page }) => {
  await page.goto("/work");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Simulates a stale tab after a redeploy: the case-study chunk no longer exists.
  await page.route("**/src/pages/CaseStudy.tsx*", (r) => r.abort());
  await page.getByRole("link", { name: "QueueZero", exact: true }).click();
  await expect(page.getByRole("heading", { name: "This page didn't load" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});

test("a figure that fails to load leaves the case study readable", async ({ page }) => {
  await page.route("**/src/figures/queuezero/BookingRace.tsx*", (r) => r.abort());
  await page.goto("/work/queuezero");
  await expect(page.getByRole("heading", { level: 1, name: "QueueZero" })).toBeVisible();
  await expect(page.getByText("The interactive figure didn't load. Reload the page to try again.")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("closing the palette opened from the mobile menu returns focus to the menu button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByPlaceholder("Search pages, projects, actions")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByPlaceholder("Search pages, projects, actions")).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});
