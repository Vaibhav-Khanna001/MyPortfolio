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

const CONDITIONAL_RESULT = "1 booking created · 24 rejected with 409 Conflict";

test("race: conditional gives exactly one booking", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/work/queuezero");
  await page.getByRole("radio", { name: "Conditional UPDATE" }).check();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("status")).toHaveText(CONDITIONAL_RESULT, { timeout: 8000 });
  expect(errors).toEqual([]);
});

test("race: naive double-books", async ({ page }) => {
  await page.goto("/work/queuezero");
  await page.getByRole("radio", { name: "Check, then write" }).check();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("status")).toHaveText(
    /^([2-9]|1\d|2[0-5]) patients were confirmed for the same slot · \d+ rejected$/,
    { timeout: 8000 },
  );
});

test("race: switching mode mid-run shows the new mode's result", async ({ page }) => {
  await page.goto("/work/queuezero");
  await page.getByRole("radio", { name: "Check, then write" }).check();
  await page.getByRole("button", { name: "Run" }).click();
  await page.getByRole("radio", { name: "Conditional UPDATE" }).check();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("status")).toHaveText(CONDITIONAL_RESULT, { timeout: 8000 });
});

test("race: reduced motion shows the result immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/queuezero");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("status")).toHaveText(CONDITIONAL_RESULT, { timeout: 300 });
});
