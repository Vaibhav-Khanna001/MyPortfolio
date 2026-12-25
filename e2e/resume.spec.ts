import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("every résumé link carries the current PDF's fingerprint", async ({ page, request }) => {
  const pdf = readFileSync("public/vaibhav-khanna-resume.pdf");
  const href = `/vaibhav-khanna-resume.pdf?v=${createHash("sha256").update(pdf).digest("hex").slice(0, 8)}`;

  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    const links = page.locator('a[href*="vaibhav-khanna-resume.pdf"]');
    await expect(links.first()).toBeVisible();
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(new Set(hrefs)).toEqual(new Set([href]));
  }

  expect((await (await request.get(href)).body()).equals(pdf)).toBe(true);
});
