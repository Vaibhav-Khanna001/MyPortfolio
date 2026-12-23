/** Guards the failure that types can't catch: a bad slug or dead link silently falls back to Home. */
import assert from "node:assert/strict";
import { flagshipProjects, secondaryProjects } from "../src/content/projects.ts";
import { metrics, profile } from "../src/content/profile.ts";
import { skills } from "../src/content/skills.ts";
import { experience } from "../src/content/experience.ts";
import { readFileSync } from "node:fs";
import { OUT, render } from "./highlight-code.ts";

const slugs = flagshipProjects.map((p) => p.slug);
assert.equal(new Set(slugs).size, slugs.length, "flagship slugs must be unique");

for (const p of flagshipProjects) {
  assert.match(p.slug, /^[a-z0-9-]+$/, `${p.name}: slug must be url-safe`);
  assert.ok(p.stats.length === 4, `${p.name}: hero stat row expects exactly 4 stats`);
  assert.ok(p.decisions.length >= 3, `${p.name}: needs at least 3 decisions to justify a case study`);
  assert.ok(p.deepDive.body.length >= 2 && p.deepDive.proof, `${p.name}: deep dive needs body and proof`);
  assert.ok(p.links.github || p.links.note, `${p.name}: must link source or explain why it can't`);
  if (p.table) {
    for (const row of p.table.rows) {
      assert.equal(row.length, p.table.headers.length, `${p.name}: table row/header width mismatch`);
    }
  }
}

for (const url of [...flagshipProjects, ...secondaryProjects].flatMap((p) =>
  "links" in p ? [p.links.github, p.links.demo] : [p.href],
)) {
  if (url) assert.match(url, /^https:\/\//, `external link must be https: ${url}`);
}

for (const job of experience) {
  assert.ok(job.work.length, `${job.company}: needs at least one work item`);
  for (const w of job.work) {
    assert.ok(w.summary && w.detail && w.tech.length, `${job.company} / ${w.title}: incomplete work item`);
  }
  // A job whose items carry layers is drawn as a layer diagram: every item in it needs them.
  if (job.work.some((w) => w.layers)) {
    for (const w of job.work) assert.ok(w.layers?.length, `${job.company} / ${w.title}: needs layers for the diagram`);
  }
}

assert.match(profile.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/, "profile email must be valid");
assert.ok(skills.every((g) => g.items.length && g.note), "every skill group needs items and a note");

const workItems = experience.reduce((n, j) => n + j.work.length, 0);

for (const m of metrics) {
  assert.ok(m.source.trim(), `metric "${m.label}" needs a source`);
}

assert.equal(
  readFileSync(OUT, "utf8"),
  await render(),
  "src/content/highlighted.ts is stale: run node --experimental-strip-types scripts/highlight-code.ts",
)

console.log(
  `content ok — ${flagshipProjects.length} case studies, ${secondaryProjects.length} projects, ` +
    `${workItems} work items, ${skills.length} skill groups`,
);
