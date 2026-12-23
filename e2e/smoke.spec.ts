import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers";

const routes = [
  "/", "/work", "/work/ledgerly", "/work/queuezero", "/work/pulseboard", "/work/lifeline",
  "/experience", "/about", "/contact", "/no-such-page",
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
