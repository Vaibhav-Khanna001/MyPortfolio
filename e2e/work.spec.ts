import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("hovering a case study shows its real screenshot beside the list", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/work");
  await page.getByRole("heading", { level: 3, name: "QueueZero" }).hover();
  const img = page.getByRole("img", { name: /QueueZero doctor dashboard/ });
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute("width", "960");
  await page.getByRole("heading", { level: 3, name: "Ledgerly" }).hover();
  await expect(page.getByText("No screenshot published for Ledgerly.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("keyboard focus on a case study shows its preview too", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/work");
  await page.getByRole("link", { name: "PulseBoard", exact: true }).focus();
  await expect(page.getByRole("img", { name: /PulseBoard monitors dashboard/ })).toBeVisible();
});

test.describe("on a touch device", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 } });
  test("no preview panel is shown", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByRole("heading", { level: 3, name: "QueueZero" })).toBeVisible();
    await expect(page.locator("[data-preview-panel]")).toBeHidden();
  });
});
