import { useEffect, useRef, useState } from "react";
import { simulateRace, type RaceMode, type RaceResult } from "./raceModel";

/** Display ms per simulated ms: a ~45 ms race plays over ~4.5 s. */
const SCALE = 100;
const COLS = 5;
const ORIGIN = { x: 48, y: 44, gap: 40 };
const SLOT = { x: 456, y: 96, w: 152, h: 70 };
const PER_ROW = 9; // 3 rows of 9 hold all 25 if every request wins

const MODES: { value: RaceMode; label: string; note: string }[] = [
  { value: "conditional", label: "Conditional UPDATE", note: "One statement that only succeeds while the slot is still available." },
  { value: "naive", label: "Check, then write", note: "Read the slot's status, then save the booking in a second step." },
];

function home(id: number) {
  return { x: ORIGIN.x + (id % COLS) * ORIGIN.gap, y: ORIGIN.y + Math.floor(id / COLS) * ORIGIN.gap };
}

function summary(r: RaceResult): string {
  return r.mode === "conditional"
    ? `${r.created} booking created · ${r.conflicts} rejected with 409 Conflict`
    : `${r.created} patients were confirmed for the same slot · ${r.conflicts} rejected`;
}

export default function BookingRace() {
  const [mode, setMode] = useState<RaceMode>("conditional");
  const [result, setResult] = useState<RaceResult | null>(null);
  const [elapsed, setElapsed] = useState(0); // simulated ms since the run started
  const frame = useRef(0);

  useEffect(() => {
    return () => cancelAnimationFrame(frame.current);
  }, []);

  function stop() {
    cancelAnimationFrame(frame.current);
  }

  function choose(next: RaceMode) {
    stop();
    setMode(next);
    setResult(null);
    setElapsed(0);
  }

  function run() {
    stop();
    const next = simulateRace(mode, Date.now() >>> 0);
    setResult(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setElapsed(Infinity);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / SCALE;
      if (t >= next.durationMs) {
        setElapsed(Infinity);
        return;
      }
      setElapsed(t);
      frame.current = requestAnimationFrame(tick);
    };
    setElapsed(0);
    frame.current = requestAnimationFrame(tick);
  }

  const done = result !== null && elapsed >= result.durationMs;
  const winners = result?.requests.filter((r) => r.outcome === 201).map((r) => r.id) ?? [];
  const doubleBooked = done && result.created > 1;

  return (
    <figure data-figure="queuezero" className="border border-rule bg-card">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule p-5">
        <fieldset>
          <legend className="label">Booking flow</legend>
          <div role="radiogroup" aria-label="Booking flow" className="mt-2.5 flex flex-wrap gap-1.5">
            {MODES.map((m) => (
              <label
                key={m.value}
                className={`relative cursor-pointer border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper ${
                  mode === m.value ? "border-ink bg-ink text-paper" : "border-rule text-muted hover:border-ink hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="booking-flow"
                  value={m.value}
                  checked={mode === m.value}
                  onChange={() => choose(m.value)}
                  // Transparent but full-size: clicks land on the real radio, and it stays focusable.
                  className="absolute inset-0 cursor-pointer appearance-none opacity-0"
                />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={run}
          className="bg-copper px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink"
        >
          Run
        </button>
      </div>

      <p className="px-5 pt-4 text-sm text-muted">{MODES.find((m) => m.value === mode)!.note}</p>

      <svg viewBox="0 0 640 260" className="block w-full" role="img" aria-label="25 patients sending booking requests for one appointment slot">
        <rect
          x={SLOT.x}
          y={SLOT.y}
          width={SLOT.w}
          height={SLOT.h}
          rx="2"
          className={`fill-paper stroke-2 transition-colors ${doubleBooked ? "stroke-copper" : done ? "stroke-pine" : "stroke-rule"}`}
        />
        <text x={SLOT.x + SLOT.w / 2} y={SLOT.y - 12} textAnchor="middle" className="fill-muted font-mono text-[11px]">
          10:30 slot
        </text>
        {doubleBooked && (
          <text x={SLOT.x + SLOT.w / 2} y={SLOT.y + SLOT.h + 22} textAnchor="middle" className="fill-copper font-mono text-[11px]">
            double-booked
          </text>
        )}

        {Array.from({ length: 25 }, (_, id) => {
          const req = result?.requests[id];
          const start = home(id);
          let { x, y } = start;
          let tone = "fill-faint";
          if (req && elapsed >= req.readMs) {
            const p = Math.min(1, (elapsed - req.readMs) / (req.resolveMs - req.readMs));
            const resolved = elapsed >= req.resolveMs;
            const slot = winners.indexOf(id);
            // Winners stack inside the slot so a double booking is visible as several markers.
            const target =
              req.outcome === 201
                ? { x: SLOT.x + 20 + (slot % PER_ROW) * 14, y: SLOT.y + 17 + Math.floor(slot / PER_ROW) * 18 }
                : { x: SLOT.x - 24, y: SLOT.y + SLOT.h / 2 };
            if (resolved && req.outcome === 409) {
              tone = "fill-copper";
            } else {
              x = start.x + (target.x - start.x) * p;
              y = start.y + (target.y - start.y) * p;
              tone = resolved ? "fill-pine" : "fill-ink";
            }
          }
          return <circle key={id} cx={x} cy={y} r="6" className={tone} />;
        })}
      </svg>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 px-5 pb-4 font-mono text-[11px] text-muted" aria-hidden>
        <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-faint" />Waiting</li>
        <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-ink" />In flight</li>
        <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-pine" />201 Created</li>
        <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-copper" />409 Conflict</li>
      </ul>
      {/* Fixed height so the result appearing does not move anything. */}
      <p role="status" aria-live="polite" className="flex min-h-12 items-center border-t border-rule px-5 text-sm font-medium text-ink">
        {done ? summary(result) : ""}
      </p>
      <figcaption className="border-t border-rule px-5 py-3 text-xs text-faint">
        A simulation of the two flows. The real test sends 25 concurrent requests to PostgreSQL 16 on every push.
      </figcaption>
    </figure>
  );
}
