import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("case-study SQL is highlighted at build time and can be copied", async ({ page, context }) => {
  const errors = trackErrors(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/work/queuezero");
  const block = page.locator("[data-code]");
  await expect(block.locator('span[style*="--shiki-token"]').first()).toBeAttached();
  await block.getByRole("button", { name: "Copy" }).click();
  await expect(block.getByRole("button", { name: "Copied" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("UPDATE");
  expect(copied).not.toContain("<span");
  expect(errors).toEqual([]);
});
