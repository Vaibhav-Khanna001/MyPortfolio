import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 900 } });

test("case study uses the full width: no label rail, wide figure, two-column decisions", async ({ page }) => {
  await page.goto("/work/pulseboard");
  const problem = page.getByRole("region", { name: "The problem" });
  const heading = problem.getByRole("heading", { level: 2 });
  const lead = problem.locator("p").first();
  const [h, p] = [await heading.boundingBox(), await lead.boundingBox()];
  // The section label sits above its content, not in a column beside it.
  expect(p!.y).toBeGreaterThan(h!.y + h!.height);
  expect(Math.abs(p!.x - h!.x)).toBeLessThan(40);

  // The section spans the viewport; its first child is the centred content container.
  const container = await page.getByRole("region", { name: "Approach" }).locator("> div").boundingBox();
  const figure = await page.locator("[data-figure]").first().boundingBox();
  expect(figure!.width).toBeGreaterThan(container!.width * 0.85);

  const decisions = page.getByRole("region", { name: "Design decisions" }).getByRole("listitem");
  const [d1, d2] = [await decisions.nth(0).boundingBox(), await decisions.nth(1).boundingBox()];
  expect(Math.abs(d1!.y - d2!.y)).toBeLessThan(4);
  expect(d2!.x).toBeGreaterThan(d1!.x + d1!.width / 2);
});

test("home project cards invite exploring, not reading", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByRole("link", { name: /Explore project/ });
  await expect(cards).toHaveCount(3);
  await expect(page.getByText(/^Read$/)).toHaveCount(0);
});
