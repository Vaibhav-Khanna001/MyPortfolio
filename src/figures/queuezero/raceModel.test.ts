import { expect, test } from "vitest";
import { simulateRace } from "./raceModel";

test("conditional mode: exactly one 201 for every seed", () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const r = simulateRace("conditional", seed);
    expect(r.created).toBe(1);
    expect(r.conflicts).toBe(24);
  }
});

test("naive mode: at least two 201s for every seed (visible double booking)", () => {
  for (let seed = 1; seed <= 1000; seed++) expect(simulateRace("naive", seed).created).toBeGreaterThanOrEqual(2);
});

test("same seed, same result", () => {
  expect(simulateRace("naive", 42)).toEqual(simulateRace("naive", 42));
});

test("every request resolves after it reads, within durationMs", () => {
  const r = simulateRace("conditional", 7);
  expect(r.requests).toHaveLength(25);
  for (const q of r.requests) {
    expect(q.resolveMs).toBeGreaterThan(q.readMs);
    expect(q.resolveMs).toBeLessThanOrEqual(r.durationMs);
  }
});

test("conditional winner is the earliest reader", () => {
  const r = simulateRace("conditional", 3);
  const earliest = [...r.requests].sort((a, b) => a.readMs - b.readMs)[0];
  expect(r.requests.find((q) => q.outcome === 201)!.id).toBe(earliest.id);
});

test("created + conflicts always equals the request count", () => {
  for (const mode of ["naive", "conditional"] as const) {
    const r = simulateRace(mode, 11, 9);
    expect(r.created + r.conflicts).toBe(9);
  }
});
