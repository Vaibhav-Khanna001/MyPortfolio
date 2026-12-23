import { expect, test, type Page } from "@playwright/test";
import { trackErrors } from "./helpers";

const feed = (lastCheckedAt: string | null, status = "UP") => ({
  overall: "PARTIAL_OUTAGE",
  updatedAt: new Date().toISOString(),
  monitors: [
    { id: "1", name: "QueueZero", groupName: "Live demos", status, lastCheckedAt, uptime24h: 100, recent: [] },
    { id: "2", name: "Payments API (demo)", groupName: "Acme platform (simulated)", status: "DOWN", lastCheckedAt, uptime24h: 50, recent: [] },
  ],
});
const mock = (page: Page, body: unknown) => page.route("**/__status", (r) => r.fulfill({ json: body }));
const footer = (page: Page) => page.getByRole("contentinfo");

test("footer reports the live demo's fresh status, and never the overall banner", async ({ page }) => {
  const errors = trackErrors(page);
  await mock(page, feed(new Date(Date.now() - 6 * 60_000).toISOString()));
  await page.goto("/");
  await expect(footer(page)).toContainText("QueueZero · operational · checked 6 min ago");
  await expect(footer(page)).not.toContainText(/outage|Payments/i);
  expect(errors).toEqual([]);
});

test("a stale check is shown as no recent check", async ({ page }) => {
  await mock(page, feed(new Date(Date.now() - 3 * 3600_000).toISOString()));
  await page.goto("/");
  await expect(footer(page)).toContainText("QueueZero · no recent check");
  await expect(footer(page)).not.toContainText("operational");
});

test("an unreachable feed says status unavailable", async ({ page }) => {
  await page.route("**/__status", (r) => r.abort("connectionrefused"));
  await page.goto("/");
  await expect(footer(page)).toContainText("status unavailable");
});

test("the feed is fetched once per page load, not on every navigation", async ({ page }) => {
  let calls = 0;
  await page.route("**/__status", (r) => {
    calls++;
    return r.fulfill({ json: feed(new Date().toISOString()) });
  });
  await page.goto("/");
  await expect(footer(page)).toContainText("QueueZero · operational");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(footer(page)).toContainText("QueueZero · operational");
  expect(calls).toBe(1);
});
