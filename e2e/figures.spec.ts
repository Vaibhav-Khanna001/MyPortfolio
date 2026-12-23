import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers";

test("case studies with a figure load it; others have none", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/work/queuezero");
  await expect(page.locator('[data-figure="queuezero"]')).toBeAttached();
  await page.goto("/work/ledgerly");
  await expect(page.locator('[data-figure="ledgerly"]')).toBeAttached();
  await page.goto("/work/pulseboard");
  await expect(page.getByRole("heading", { level: 1, name: "PulseBoard" })).toBeVisible();
  await expect(page.locator("[data-figure]")).toHaveCount(0);
  expect(errors).toEqual([]);
});
