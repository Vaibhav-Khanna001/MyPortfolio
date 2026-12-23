import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers";

const routes = [
  "/", "/work", "/work/ledgerly", "/work/queuezero", "/work/pulseboard", "/work/lifeline",
  "/experience", "/about", "/contact", "/colophon", "/no-such-page",
];

for (const route of routes) {
  test(`renders ${route} without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(route);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.locator("#root").innerHTML()).not.toBe("");
    expect(errors).toEqual([]);
  });
}

test("home metrics show their sources", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Source for smaller filter payloads" }).click();
  await expect(page.locator("[popover]:popover-open")).toHaveText(
    "Measured on the product-filter API at TMRW; internal, not publicly available.",
  );
  // The list under the grid keeps every source readable in print and in browsers without popovers.
  await expect(page.getByRole("list", { name: "Sources" }).getByRole("listitem")).toHaveCount(4);
});
