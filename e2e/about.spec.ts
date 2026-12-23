import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("selecting a skill lists where it was used, and links land on the write-up", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/about");
  const skill = page.getByRole("button", { name: "MongoDB", exact: true });
  await skill.click();
  await expect(skill).toHaveAttribute("aria-pressed", "true");
  const used = page.getByRole("list", { name: "Where MongoDB was used" });
  await expect(used.getByRole("link").first()).toBeVisible();
  await used.getByRole("link", { name: /MongoDB projections/ }).click();
  await expect(page).toHaveURL(/\/experience#work-order-and-product-api/);
  // Measured directly: toBeInViewport gave a false pass while the page transition was still running.
  const target = page.locator("#work-order-and-product-api-optimisation-with-mongodb-projections");
  await page.waitForFunction(() => document.getAnimations().length === 0); // let the 240 ms transition settle
  await page.waitForTimeout(100);
  const top = await target.evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThan(400);
  expect(errors).toEqual([]);
});

test("skills with no evidence stay plain text", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Prompt engineering", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Prompt engineering" })).toHaveCount(0);
});
