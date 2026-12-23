import { expect, test } from "vitest";
import { flagshipProjects } from "../../content/projects";
import { checkPostings, parseBenchmark } from "./benchmark";

const ledgerly = flagshipProjects.find((p) => p.slug === "ledgerly")!;

test("parses all six rows, carrying contention forward", () => {
  const rows = parseBenchmark(ledgerly.table!.rows);
  expect(rows).toHaveLength(6);
  expect(rows.filter((r) => r.contention === "hot")).toHaveLength(3);
});

test("exact values from the README table", () => {
  const rows = parseBenchmark(ledgerly.table!.rows);
  expect(rows.find((r) => r.contention === "uniform" && r.strategy === "ordered-row-lock")).toEqual({
    contention: "uniform", strategy: "ordered-row-lock", tps: 1451, p50Ms: 12.1, p99Ms: 154, shed: 0,
  });
  expect(rows.find((r) => r.contention === "hot" && r.strategy === "serializable-retry")!.shed).toBe(478);
});

test("an unknown contention label is an error, not a silent mislabel", () => {
  expect(() => parseBenchmark([["Something else", "ordered-row-lock", "1", "1 ms", "1 ms", "0"]])).toThrow();
});

test("balanced postings are accepted", () => {
  expect(checkPostings([{ direction: "DEBIT", amount: "500" }, { direction: "CREDIT", amount: "500" }])).toEqual({ ok: true });
});

test("unbalanced postings are refused with the signed sum", () => {
  expect(checkPostings([{ direction: "DEBIT", amount: "1000" }, { direction: "CREDIT", amount: "500" }])).toEqual({
    ok: false, reason: "Refused: postings sum to +500.00, must sum to 0",
  });
  expect(checkPostings([{ direction: "DEBIT", amount: "500" }, { direction: "CREDIT", amount: "500.25" }])).toEqual({
    ok: false, reason: "Refused: postings sum to −0.25, must sum to 0",
  });
});

test.each(["", " ", "0", "0.00", "-5", "abc", "10.555", "1e3", "1000000000001", "5.", ".5"])(
  "invalid amount %j is refused, never accepted",
  (bad) => {
    const r = checkPostings([{ direction: "DEBIT", amount: bad }, { direction: "CREDIT", amount: bad }]);
    expect(r).toEqual({ ok: false, reason: "Enter amounts in rupees, up to 2 decimal places, greater than 0" });
  },
);

test("paise are exact: 0.10 + 0.20 balances 0.30", () => {
  expect(checkPostings([
    { direction: "DEBIT", amount: "0.10" }, { direction: "DEBIT", amount: "0.20" }, { direction: "CREDIT", amount: "0.30" },
  ])).toEqual({ ok: true });
});
