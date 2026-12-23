import { expect, test, type Page } from "@playwright/test";
import { trackErrors } from "./helpers";

const PLACEHOLDER = "Search pages, projects, actions";

/** goto resolves on load, which can precede React's effects; wait for the mounted app before typing. */
async function ready(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.getByRole("button", { name: "Open command palette" })).toBeVisible();
}

test("⌘K opens, filters, and navigates", async ({ page }) => {
  const errors = trackErrors(page);
  await ready(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder(PLACEHOLDER).fill("ledg");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/ledgerly$/);
  await expect(page.getByPlaceholder(PLACEHOLDER)).toBeHidden();
  expect(errors).toEqual([]);
});

test("Escape closes and returns focus to the trigger", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open command palette" });
  await trigger.click();
  await expect(page.getByPlaceholder(PLACEHOLDER)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByPlaceholder(PLACEHOLDER)).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("no matches shows an empty state", async ({ page }) => {
  await ready(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder(PLACEHOLDER).fill("zzzzqqq");
  await expect(page.getByText("No matches")).toBeVisible();
});

test("Copy email confirms in place", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await ready(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("option", { name: "Copy email" }).click();
  await expect(page.getByRole("option", { name: "Email copied" })).toBeVisible();
});

test("palette code is not in the initial bundle", async ({ page }) => {
  const loaded: string[] = [];
  page.on("request", (r) => loaded.push(r.url()));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(loaded.some((u) => u.includes("cmdk"))).toBe(false);
});

test("palette reaches the colophon", async ({ page }) => {
  await ready(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder(PLACEHOLDER).fill("colophon");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/colophon$/);
});
