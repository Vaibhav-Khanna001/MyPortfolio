import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test("colophon is reachable from the footer and states the enforced budget", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Colophon" }).click();
  await expect(page).toHaveURL(/\/colophon$/);
  await expect(page.getByRole("heading", { level: 1, name: "How this site is built" })).toBeVisible();
  await expect(page.getByText("120 KB")).toBeVisible();
  expect(errors).toEqual([]);
});

