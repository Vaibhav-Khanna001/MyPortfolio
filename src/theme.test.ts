/// <reference types="node" />
// Node types for this test only: it reads the shipped stylesheet (Vitest stubs CSS imports, ?raw included).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./index.css", import.meta.url), "utf8");

/** Reads a token block from index.css, so the test checks the colours the site actually ships. */
function tokens(selector: RegExp): Record<string, string> {
  const block = css.match(selector)?.[1] ?? "";
  return Object.fromEntries([...block.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each([
  ["paper", /@theme\s*\{([^}]*)\}/],
  ["ink", /\[data-theme="ink"\]\s*\{([^}]*)\}/],
])("%s mode", (_, selector) => {
  const t = tokens(selector);
  it("defines every colour token", () => {
    expect(Object.keys(t).sort()).toEqual(["card", "copper", "copper-soft", "faint", "ink", "ink-soft", "muted", "paper", "paper-2", "pine", "pine-soft", "rule", "rule-soft"]);
  });
  it.each(["ink", "ink-soft", "muted", "copper", "pine"])("%s text meets WCAG AA on paper and card", (text) => {
    expect(contrast(t[text], t.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t[text], t.card)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["muted", "ink-soft"])("code caption %s meets AA on paper-2", (text) => {
    expect(contrast(t[text], t["paper-2"])).toBeGreaterThanOrEqual(4.5);
  });
  it("faint labels stay legible (AA large / UI, 3:1)", () => {
    expect(contrast(t.faint, t.paper)).toBeGreaterThanOrEqual(3);
  });
  it("buttons: paper text on ink and on copper", () => {
    expect(contrast(t.paper, t.ink)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.paper, t.copper)).toBeGreaterThanOrEqual(4.5);
  });
});
