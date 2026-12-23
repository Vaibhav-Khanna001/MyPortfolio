import { useEffect, useRef, useState } from "react";
import Segmented from "../Segmented";
import { MONITORS, REPLICAS, TICKS, simulateSchedule, type Schedule } from "./schedulerModel";

type Mode = "locking" | "none";
const MODES = [
  { value: "locking" as Mode, label: "FOR UPDATE SKIP LOCKED" },
  { value: "none" as Mode, label: "No locking" },
];
const TICK_MS = 400; // 12 ticks ≈ 4.8 s
const seconds = (every: number) => `${every * 5}s`;

export default function SchedulerFigure() {
  const [mode, setMode] = useState<Mode>("locking");
  const [run, setRun] = useState<Schedule | null>(null);
  const [shown, setShown] = useState(0); // ticks revealed so far
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  function start() {
    window.clearInterval(timer.current);
    const next = simulateSchedule(mode === "locking", Date.now() >>> 0);
    setRun(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(TICKS);
      return;
    }
    setShown(1);
    timer.current = window.setInterval(() => {
      setShown((n) => {
        if (n + 1 >= TICKS) window.clearInterval(timer.current);
        return Math.min(n + 1, TICKS);
      });
    }, TICK_MS);
  }

  function choose(next: Mode) {
    window.clearInterval(timer.current);
    setMode(next);
    setRun(null);
    setShown(0);
  }

  const tick = run && shown > 0 ? run.ticks[shown - 1] : null;
  const twiceSoFar = run ? run.ticks.slice(0, shown).reduce((n, t) => n + t.claims.reduce((s, c) => s + c.monitors.length, 0) - new Set(t.claims.flatMap((c) => c.monitors)).size, 0) : 0;

  return (
    <figure data-figure="pulseboard" className="border border-rule bg-card">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule p-5">
        <Segmented legend="How replicas claim due monitors" name="claim-mode" options={MODES} value={mode} onChange={choose} />
        <button type="button" onClick={start} className="bg-copper px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink">
          Run one minute
        </button>
      </div>

      <div className="overflow-x-auto p-5" aria-hidden="true">
        <div className="grid min-w-[34rem] grid-cols-[4.5rem_repeat(16,minmax(0,1fr))] gap-1 font-mono text-[10px]">
          <span className="text-faint">monitor</span>
          {MONITORS.map((m) => (
            <span key={m.id} className="text-center text-faint">
              {seconds(m.every)}
            </span>
          ))}
          {REPLICAS.map((r) => {
            const claim = tick?.claims.find((c) => c.replica === r);
            return [
              <span key={r} className="self-center text-ink-soft">
                replica {r}
              </span>,
              ...MONITORS.map((m) => {
                const mine = claim?.monitors.includes(m.id);
                const doubled = mine && tick!.doubled.includes(m.id);
                const skipped = claim?.skipped.includes(m.id);
                return (
                  <span
                    key={`${r}-${m.id}`}
                    className={`aspect-square border transition-colors duration-150 ${
                      doubled
                        ? "border-copper bg-copper"
                        : mine
                          ? "border-pine bg-pine"
                          : skipped
                            ? "border-dashed border-faint"
                            : "border-rule-soft"
                    }`}
                  />
                );
              }),
            ];
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2.5 bg-pine" /> Checked</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 border border-dashed border-faint" /> Locked by another replica, skipped</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 bg-copper" /> Checked twice</span>
        </div>
      </div>

      <p role="status" aria-live="polite" className="flex min-h-12 flex-wrap items-center gap-x-3 border-t border-rule px-5 text-sm text-ink">
        {tick && (
          <>
            <span className="font-mono text-xs text-faint">
              Tick {tick.tick + 1} of {TICKS}
            </span>
            <span>{tick.claims.map((c) => `${c.replica} checked ${c.monitors.length}`).join(", ")}</span>
            <span className={`font-medium ${twiceSoFar > 0 ? "text-copper" : "text-pine"}`}>Checked twice: {twiceSoFar}</span>
          </>
        )}
      </p>
      <figcaption className="border-t border-rule px-5 py-3 text-xs text-faint">
        A model of the claim step: three replicas, sixteen monitors, a 5 s tick. In PulseBoard the claim is one SQL statement;
        an integration test runs eight concurrent claims over 200 due monitors.
      </figcaption>
    </figure>
  );
}
