/** Fails the build gate when the Home entry script outgrows its budget. Run after `npm run build`. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

export const HOME_BUDGET_KB = 120;

const html = readFileSync("dist/index.html", "utf8");
const entry = html.match(/<script type="module" crossorigin src="\/(assets\/index-[\w-]+\.js)"/)?.[1];
assert.ok(entry, "entry script not found in dist/index.html: run npm run build first");
const kb = gzipSync(readFileSync(`dist/${entry}`)).length / 1024;
assert.ok(kb <= HOME_BUDGET_KB, `Home entry is ${kb.toFixed(1)} KB gzip, budget ${HOME_BUDGET_KB} KB`);
console.log(`budget ok — Home entry ${kb.toFixed(1)} KB gzip of ${HOME_BUDGET_KB} KB`);
