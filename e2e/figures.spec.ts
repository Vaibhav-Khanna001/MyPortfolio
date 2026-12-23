import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers";

test("each case study loads its own figure", async ({ page }) => {
  const errors = trackErrors(page);
  for (const slug of ["queuezero", "ledgerly", "pulseboard", "lifeline"]) {
    await page.goto(`/work/${slug}`);
    await expect(page.locator(`[data-figure="${slug}"]`)).toBeAttached();
  }
  expect(errors).toEqual([]);
});

test("pulseboard: SKIP LOCKED never double-checks; no locking does", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // jump to the end of each run
  await page.goto("/work/pulseboard");
  const status = page.locator('[data-figure="pulseboard"] [role="status"]');
  await page.getByRole("button", { name: "Run one minute" }).click();
  await expect(status).toContainText("Checked twice: 0");
  await page.getByRole("radio", { name: "No locking" }).check();
  await page.getByRole("button", { name: "Run one minute" }).click();
  await expect(status).toContainText(/Checked twice: [1-9]\d*/);
});

test("pulseboard: a run animates tick by tick when motion is allowed", async ({ page }) => {
  await page.goto("/work/pulseboard");
  await page.getByRole("button", { name: "Run one minute" }).click();
  const status = page.locator('[data-figure="pulseboard"] [role="status"]');
  await expect(status).toContainText(/Tick [1-9]/);
  await expect(status).toContainText("Tick 12 of 12", { timeout: 8000 });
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

test("list → case study → Back keeps both pages intact", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/work");
  await page.getByRole("link", { name: "QueueZero", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "QueueZero" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Run" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: /Systems I built/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("direct load of a case study renders its figure", async ({ page }) => {
  await page.goto("/work/ledgerly");
  await expect(page.getByRole("radio", { name: "Throughput" })).toBeVisible();
});

test("case study title shares its transition name with the project card", async ({ page }) => {
  await page.goto("/work/queuezero");
  const h1 = page.getByRole("heading", { level: 1, name: "QueueZero" });
  await expect(h1).toHaveCSS("view-transition-name", "project-queuezero");
  await page.goto("/work");
  const card = page.getByRole("heading", { level: 3, name: "QueueZero" });
  await expect(card).toHaveCSS("view-transition-name", "project-queuezero");
});

test("no duplicate view-transition-name on any page", async ({ page }) => {
  for (const route of ["/", "/work", "/work/queuezero"]) {
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    const names = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("*")]
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n && n !== "none"),
    );
    expect(new Set(names).size).toBe(names.length);
  }
});

test("following a project link starts a view transition", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { vtCalls: number };
    w.vtCalls = 0;
    const original = document.startViewTransition?.bind(document);
    if (original) {
      document.startViewTransition = ((arg: Parameters<typeof original>[0]) => {
        w.vtCalls++;
        return original(arg);
      }) as typeof document.startViewTransition;
    }
  });
  await page.goto("/work");
  await page.getByRole("link", { name: "QueueZero", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "QueueZero" })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { vtCalls: number }).vtCalls)).toBeGreaterThan(0);
});

test("lifeline: a request ends filled or reports how far it got, and says it is in development", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/lifeline");
  const fig = page.locator('[data-figure="lifeline"]');
  await expect(fig.locator("figcaption")).toContainText("In development");
  await page.getByRole("radio", { name: "O−" }).check();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(fig.getByRole("status")).toContainText(/(Filled in the (3|8|15) km wave|Not filled within 15 km)/);
});

test("lifeline: waves widen one at a time when motion is allowed", async ({ page }) => {
  await page.goto("/work/lifeline");
  await page.getByRole("radio", { name: "AB+" }).check();
  await page.getByRole("button", { name: "Send request" }).click();
  const status = page.locator('[data-figure="lifeline"]').getByRole("status");
  await expect(status).toContainText("Wave 1 · 3 km");
});
