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

test("ledgerly: hot-row shed requests show 478 for serializable-retry", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/work/ledgerly");
  await page.getByRole("radio", { name: "60% on one hot row" }).check();
  await page.getByRole("radio", { name: "Shed requests" }).check();
  await expect(page.getByText("serializable-retry — 478", { exact: true })).toBeVisible();
  await expect(page.getByText("ordered-row-lock — 0", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("ledgerly: throughput is the default view", async ({ page }) => {
  await page.goto("/work/ledgerly");
  await expect(page.getByRole("radio", { name: "Throughput" })).toBeChecked();
  await expect(page.getByText("ordered-row-lock — 1451 TPS", { exact: true })).toBeVisible();
});

test("ledgerly: unbalanced posting is refused, balanced is accepted", async ({ page }) => {
  await page.goto("/work/ledgerly");
  await page.getByLabel("Amount, line 1").fill("1000");
  await page.getByRole("button", { name: "Post transaction" }).click();
  await expect(page.getByRole("status")).toHaveText("Refused: postings sum to +500.00, must sum to 0");
  await page.getByLabel("Amount, line 1").fill("500");
  await page.getByRole("button", { name: "Post transaction" }).click();
  await expect(page.getByRole("status")).toHaveText("Accepted");
});
