import type { Page } from "@playwright/test";

// The site loads its fonts from Google's CDN; a network blip there is not a site defect (text falls back).
const THIRD_PARTY_FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

/** Collects uncaught errors and console.error calls for the lifetime of the page. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error" || THIRD_PARTY_FONTS.test(m.location().url)) return;
    errors.push(`console.error: ${m.text()} (${m.location().url})`);
  });
  return errors;
}
