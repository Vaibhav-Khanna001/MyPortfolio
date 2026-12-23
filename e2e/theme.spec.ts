import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const theme = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.dataset.theme);

test("the toggle switches to ink mode and the choice survives a reload", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  expect(await theme(page)).toBe("paper");
  const toggle = page.getByRole("button", { name: "Ink mode" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await theme(page)).toBe("ink");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(21, 18, 15)");
  await page.reload();
  expect(await theme(page)).toBe("ink");
  expect(errors).toEqual([]);
});

test("a dark system preference starts in ink mode before the app renders", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForFunction(() => document.documentElement.dataset.theme !== undefined);
  expect(await theme(page)).toBe("ink");
});

test("the command palette can switch the theme", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open command palette" }).click();
  await page.getByPlaceholder("Search pages, projects, actions").fill("ink mode");
  await page.keyboard.press("Enter");
  await expect.poll(() => theme(page)).toBe("ink");
});
