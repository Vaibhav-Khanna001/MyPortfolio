import { useState } from "react";
import Segmented from "../Segmented";
import { flagshipProjects } from "../../content/projects";
import { checkPostings, parseBenchmark, type Contention, type PostingCheck, type PostingLine } from "./benchmark";

const ROWS = parseBenchmark(flagshipProjects.find((p) => p.slug === "ledgerly")!.table!.rows);

const CONTENTIONS = [
  { value: "uniform", label: "Uniform, 40 accounts" },
  { value: "hot", label: "60% on one hot row" },
] as const satisfies readonly { value: Contention; label: string }[];

type Metric = "tps" | "p50Ms" | "p99Ms" | "shed";
const METRICS: readonly { value: Metric; label: string; unit: string; better: string }[] = [
  { value: "tps", label: "Throughput", unit: " TPS", better: "Higher is better" },
  { value: "p50Ms", label: "p50", unit: " ms", better: "Lower is better" },
  { value: "p99Ms", label: "p99", unit: " ms", better: "Lower is better" },
  { value: "shed", label: "Shed requests", unit: "", better: "Requests abandoned with 503 after the retry budget ran out, of 3,000. Lower is better" },
];

function BenchmarkExplorer() {
  const [contention, setContention] = useState<Contention>("uniform");
  const [metric, setMetric] = useState<Metric>("tps");
  const rows = ROWS.filter((r) => r.contention === contention);
  const max = Math.max(...rows.map((r) => r[metric]), 1);
  const m = METRICS.find((x) => x.value === metric)!;

  return (
    <figure data-figure="ledgerly" className="border border-rule bg-card">
      <div className="flex flex-wrap gap-x-8 gap-y-4 border-b border-rule p-5">
        <Segmented legend="Contention" name="contention" options={CONTENTIONS} value={contention} onChange={setContention} />
        <Segmented legend="Metric" name="metric" options={METRICS} value={metric} onChange={setMetric} />
      </div>
      <div className="space-y-4 p-5">
        <p className="text-xs text-faint">{m.better}.</p>
        {rows.map((r) => (
          <div key={r.strategy}>
            <p className={`font-mono text-[13px] ${r.strategy === "ordered-row-lock" ? "text-pine" : "text-ink-soft"}`}>
              {`${r.strategy} — ${r[metric]}${m.unit}`}
            </p>
            <div className="mt-1.5 h-2.5 bg-paper-2" aria-hidden>
              <div
                className={`h-full transition-[width] duration-[240ms] ease-out motion-reduce:transition-none ${
                  r.strategy === "ordered-row-lock" ? "bg-pine" : "bg-faint"
                }`}
                // A zero still gets a hairline, so "0 shed" reads as measured, not missing.
                style={{ width: `${Math.max((r[metric] / max) * 100, 0.6)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="border-t border-rule px-5 py-3 text-xs text-faint">
        Measured results from the repository's benchmark harness. Two contention levels were measured; nothing here is
        interpolated.
      </figcaption>
    </figure>
  );
}

function PostingCheckFigure() {
  const [lines, setLines] = useState<PostingLine[]>([
    { direction: "DEBIT", amount: "500" },
    { direction: "CREDIT", amount: "500" },
  ]);
  const [result, setResult] = useState<PostingCheck | null>(null);

  function update(i: number, patch: Partial<PostingLine>) {
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
    setResult(null); // a result for different numbers would be misleading
  }

  return (
    <figure className="border border-rule bg-card">
      <form
        className="space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(checkPostings(lines));
        }}
      >
        <p className="label">Post a transaction</p>
        {lines.map((line, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={`dir-${i}`}>{`Direction, line ${i + 1}`}</label>
            <select
              id={`dir-${i}`}
              value={line.direction}
              onChange={(e) => update(i, { direction: e.target.value as PostingLine["direction"] })}
              className="border border-rule bg-paper px-2.5 py-2 text-sm text-ink"
            >
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </select>
            <span className="font-mono text-sm text-muted" aria-hidden>₹</span>
            <label className="sr-only" htmlFor={`amt-${i}`}>{`Amount, line ${i + 1}`}</label>
            <input
              id={`amt-${i}`}
              inputMode="decimal"
              autoComplete="off"
              value={line.amount}
              onChange={(e) => update(i, { amount: e.target.value })}
              className="w-40 border border-rule bg-paper px-2.5 py-2 font-mono text-sm text-ink"
            />
          </div>
        ))}
        <button type="submit" className="bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-pine">
          Post transaction
        </button>
      </form>
      <p
        role="status"
        aria-live="polite"
        className={`flex min-h-12 items-center border-t border-rule px-5 font-mono text-[13px] ${
          result?.ok ? "text-pine" : "text-copper"
        }`}
      >
        {result ? (result.ok ? "Accepted" : result.reason) : ""}
      </p>
      <figcaption className="border-t border-rule px-5 py-3 text-xs text-faint">
        Client-side illustration of the deferred constraint. The real check runs in PostgreSQL at COMMIT.
      </figcaption>
    </figure>
  );
}

export default function LedgerlyFigures() {
  return (
    <div className="space-y-5">
      <BenchmarkExplorer />
      <PostingCheckFigure />
    </div>
  );
}
