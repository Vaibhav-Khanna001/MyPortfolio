import { test, expect, type Page } from "@playwright/test";

const routes = [
  "/", "/work", "/work/ledgerly", "/work/queuezero", "/work/pulseboard", "/work/lifeline",
  "/experience", "/about", "/contact", "/no-such-page",
];

/** Collects uncaught errors and console.error calls for the lifetime of the page. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });
  return errors;
}

for (const route of routes) {
  test(`renders ${route} without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(route);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.locator("#root").innerHTML()).not.toBe("");
    expect(errors).toEqual([]);
  });
}
