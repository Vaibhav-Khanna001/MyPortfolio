import { expect, test } from "@playwright/test";

const SITE = "https://vaibhav-khanna-portfolio.onrender.com";
const canonical = (page: import("@playwright/test").Page) => page.locator('link[rel="canonical"]');

test("canonical follows the route on the live origin", async ({ page }) => {
  await page.goto("/work/ledgerly");
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/work/ledgerly`);
  await page.getByRole("link", { name: "Experience" }).first().click();
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/experience`);
  await expect(canonical(page)).toHaveCount(1);
});

test("unknown paths and trailing slashes canonicalise cleanly", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/`);
  await page.goto("/about/");
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/about`);
});
