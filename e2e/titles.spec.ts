import { expect, test } from "@playwright/test";

const cases: [string, string][] = [
  ["/", "Vaibhav Khanna — Software Development Engineer"],
  ["/work", "Work — Vaibhav Khanna"],
  ["/work/ledgerly", "Ledgerly — Vaibhav Khanna"],
  ["/experience", "Experience — Vaibhav Khanna"],
  ["/about", "About — Vaibhav Khanna"],
  ["/contact", "Contact — Vaibhav Khanna"],
  ["/colophon", "Colophon — Vaibhav Khanna"],
  ["/no-such-page", "Vaibhav Khanna — Software Development Engineer"],
];

for (const [path, title] of cases) {
  test(`title for ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
  });
}

test("title follows client-side navigation", async ({ page }) => {
  await page.goto("/work");
  await expect(page).toHaveTitle("Work — Vaibhav Khanna");
  await page.getByRole("link", { name: "QueueZero", exact: true }).first().click();
  await expect(page).toHaveTitle("QueueZero — Vaibhav Khanna");
});
