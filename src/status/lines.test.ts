import { describe, expect, it } from "vitest";
import { statusLines } from "./lines";

const now = new Date("2027-01-01T12:00:00Z");
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();
const feed = (monitors: unknown[]) => ({ overall: "PARTIAL_OUTAGE", updatedAt: now.toISOString(), monitors });
const live = (over: Record<string, unknown> = {}) => ({ id: "1", name: "QueueZero", groupName: "Live demos", status: "UP", lastCheckedAt: minutesAgo(6), ...over });

describe("statusLines", () => {
  it("shows waiting and failure states plainly", () => {
    expect(statusLines("checking", now)).toEqual(["checking status…"]);
    expect(statusLines("unavailable", now)).toEqual(["status unavailable"]);
  });

  it("reports live demos with status and freshness", () => {
    expect(statusLines(feed([live()]), now)).toEqual(["QueueZero · operational · checked 6 min ago"]);
    expect(statusLines(feed([live({ status: "DOWN", lastCheckedAt: minutesAgo(0.2) })]), now)).toEqual(["QueueZero · down · checked just now"]);
  });

  it("never shows a status it did not freshly receive", () => {
    expect(statusLines(feed([live({ lastCheckedAt: minutesAgo(61) })]), now)).toEqual(["QueueZero · no recent check"]);
    expect(statusLines(feed([live({ lastCheckedAt: null })]), now)).toEqual(["QueueZero · no recent check"]);
  });

  it("ignores every other group and the overall banner", () => {
    const lines = statusLines(feed([live(), live({ name: "Payments API (demo)", groupName: "Acme platform (simulated)", status: "DOWN" })]), now);
    expect(lines).toEqual(["QueueZero · operational · checked 6 min ago"]);
    expect(lines.join(" ")).not.toMatch(/outage/i);
  });

  it("treats a malformed or empty feed as unavailable", () => {
    expect(statusLines(feed([]), now)).toEqual(["status unavailable"]);
    expect(statusLines({ nope: true }, now)).toEqual(["status unavailable"]);
    expect(statusLines("<!doctype html>", now)).toEqual(["status unavailable"]);
    expect(statusLines(feed([{ name: 3, groupName: "Live demos" }]), now)).toEqual(["status unavailable"]);
  });
});
