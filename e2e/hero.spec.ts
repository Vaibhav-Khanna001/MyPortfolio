import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("hero headline is title-cased", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Backend And Full-Stack Engineer Working On Commerce Systems At Scale.",
  );
});

test("hero uses the topographic background, not ruled lines", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await expect(page.locator(".ruled")).toHaveCount(0);
  const terrain = page.locator("[data-terrain]");
  await expect(terrain).toHaveAttribute("aria-hidden", "true");
  const svg = await page.request.get("/topography.svg");
  expect(svg.ok()).toBe(true);
  expect(errors).toEqual([]);
});

test("the copper light follows a mouse pointer over the hero", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const terrain = page.locator("[data-terrain]");
  // goto resolves before React's effects attach the listener; keep moving, as a visitor would.
  await expect(async () => {
    await page.mouse.move(180, 280);
    await page.mouse.move(200, 300, { steps: 2 });
    expect(await terrain.evaluate((el) => el.style.getPropertyValue("--mx"))).toBe("200px");
  }).toPass({ timeout: 5000 });
});

test("under reduced motion the light stays put", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.mouse.move(180, 280);
  await page.mouse.move(200, 300, { steps: 2 });
  await page.waitForTimeout(300);
  expect(await page.locator("[data-terrain]").evaluate((el) => el.style.getPropertyValue("--mx"))).toBe("");
});
