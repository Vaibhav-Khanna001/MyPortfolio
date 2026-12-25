import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ media: "print" });
});

test("printing hides navigation, background art and the status line", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.locator("[data-terrain]")).toBeHidden();
  await expect(page.getByText("Source - PulseBoard")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("printed external links show their address", async ({ page }) => {
  await page.goto("/contact");
  const link = page.locator('main a[href^="https://"]').first();
  const after = await link.evaluate((el) => getComputedStyle(el, "::after").content);
  expect(after).toContain("https://");
});

test("a figure prints its result without controls; a figure never run is left out", async ({ page }) => {
  await page.goto("/work/queuezero");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('[data-figure="queuezero"]')).toBeAttached(); // lazy: wait, or "hidden" passes vacuously
  await expect(page.locator('[data-figure="queuezero"]')).toBeHidden(); // not run: an empty diagram is noise on paper
  await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Run" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator('[data-figure="queuezero"]')).toBeVisible();
  await expect(page.locator('[data-figure="queuezero"] button')).toBeHidden();
  await expect(page.locator('[data-figure="queuezero"] fieldset')).toBeHidden();
});

test("the Ledgerly benchmark, which always shows data, still prints", async ({ page }) => {
  await page.goto("/work/ledgerly");
  await expect(page.locator('[data-figure="ledgerly"]')).toBeVisible();
});

test("ink mode prints black on white", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "ink"));
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("color", "rgb(0, 0, 0)");
});
