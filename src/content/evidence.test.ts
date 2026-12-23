import { describe, expect, it } from "vitest";
import { evidenceFor, normalizeSkill } from "./evidence";

describe("normalizeSkill", () => {
  it("drops versions, build notes and .js suffixes", () => {
    expect(normalizeSkill("React 19")).toEqual(["react"]);
    expect(normalizeSkill("NestJS 12 (ESM)")).toEqual(["nestjs"]);
    expect(normalizeSkill("Spring Boot 3.5")).toEqual(["spring boot"]);
    expect(normalizeSkill("Express.js")).toEqual(normalizeSkill("Express 5"));
  });
  it("splits combined entries", () => {
    expect(normalizeSkill("PostgreSQL 17 + PostGIS 3.5")).toEqual(["postgresql", "postgis"]);
  });
});

describe("evidenceFor", () => {
  it("finds case studies by stack", () => {
    const names = evidenceFor("PostgreSQL").map((e) => e.name);
    expect(names).toEqual(expect.arrayContaining(["Ledgerly", "QueueZero", "PulseBoard", "Lifeline"]));
  });
  it("finds work items by tech, linked to their anchor", () => {
    const work = evidenceFor("MongoDB").filter((e) => e.kind === "work");
    expect(work.length).toBeGreaterThan(2);
    expect(work[0].href).toMatch(/^\/experience#work-/);
  });
  it("never infers beyond the listed names", () => {
    expect(evidenceFor("Docker").map((e) => e.name)).not.toContain("PulseBoard"); // PulseBoard lists only Docker Compose
    expect(evidenceFor("Kubernetes")).toEqual([]);
  });
});
