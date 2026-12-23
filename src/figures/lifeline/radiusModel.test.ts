import { describe, expect, it } from "vitest";
import { WAVES_KM, canDonate, simulateRequest } from "./radiusModel";

const groups = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"] as const;

describe("canDonate (red cells)", () => {
  it("O- gives to everyone; AB+ receives from everyone", () => {
    for (const g of groups) expect(canDonate("O-", g)).toBe(true);
    for (const g of groups) expect(canDonate(g, "AB+")).toBe(true);
  });
  it("respects ABO and Rh", () => {
    expect(canDonate("A+", "A-")).toBe(false);
    expect(canDonate("B-", "A+")).toBe(false);
    expect(canDonate("A-", "AB-")).toBe(true);
  });
});

describe("simulateRequest", () => {
  it("never alerts an incompatible, ineligible or out-of-ring donor", () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const group of groups) {
        const r = simulateRequest(group, 2, seed);
        r.waves.forEach((w, k) => {
          for (const id of w.alerted) {
            const d = r.donors[id];
            expect(canDonate(d.group, group)).toBe(true);
            expect(d.eligible).toBe(true);
            expect(d.km).toBeLessThanOrEqual(WAVES_KM[k]);
          }
        });
      }
    }
  });

  it("stops widening once the units are committed, and never over-commits", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const r = simulateRequest("A+", 2, seed);
      expect(r.committed.length).toBeLessThanOrEqual(2);
      if (r.filled) expect(r.waves.length).toBe(r.filledInWave! + 1);
      else expect(r.waves.length).toBe(WAVES_KM.length);
    }
  });

  it("alerts each donor at most once and is deterministic per seed", () => {
    const r = simulateRequest("O+", 3, 11);
    const all = r.waves.flatMap((w) => w.alerted);
    expect(new Set(all).size).toBe(all.length);
    expect(simulateRequest("O+", 3, 11)).toEqual(r);
  });

  it("usually fills a common group within the 15 km wave", () => {
    const filled = Array.from({ length: 100 }, (_, i) => simulateRequest("A+", 2, i + 1)).filter((r) => r.filled).length;
    expect(filled).toBeGreaterThan(80);
  });
});
