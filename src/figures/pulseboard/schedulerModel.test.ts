import { describe, expect, it } from "vitest";
import { MONITORS, REPLICAS, simulateSchedule } from "./schedulerModel";

describe("simulateSchedule", () => {
  it("with SKIP LOCKED, no monitor is ever checked twice in a tick", () => {
    for (let seed = 1; seed <= 500; seed++) expect(simulateSchedule(true, seed).checkedTwice).toBe(0);
  });

  it("without locking, overlapping replicas double-check monitors", () => {
    const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
    const doubled = seeds.filter((s) => simulateSchedule(false, s).checkedTwice > 0).length;
    expect(doubled).toBeGreaterThanOrEqual(190);
  });

  it("with locking, every monitor is checked exactly on its interval: never starved, never early", () => {
    const run = simulateSchedule(true, 7);
    for (const m of MONITORS) {
      const at = run.ticks.flatMap((t) => (t.claims.some((c) => c.monitors.includes(m.id)) ? [t.tick] : []));
      expect(at.length).toBeGreaterThan(0);
      for (let k = 1; k < at.length; k++) expect(at[k] - at[k - 1]).toBe(m.every);
    }
  });

  it("is deterministic per seed and reports skipped rows only when locking", () => {
    expect(simulateSchedule(true, 3)).toEqual(simulateSchedule(true, 3));
    expect(simulateSchedule(true, 3).ticks.some((t) => t.claims.some((c) => c.skipped.length > 0))).toBe(true);
    expect(simulateSchedule(false, 3).ticks.every((t) => t.claims.every((c) => c.skipped.length === 0))).toBe(true);
  });

  it("has three replicas", () => {
    expect(REPLICAS).toEqual(["A", "B", "C"]);
  });
});
