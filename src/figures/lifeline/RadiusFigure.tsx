import { useEffect, useRef, useState } from "react";
import Segmented from "../Segmented";
import { WAVES_KM, canDonate, simulateRequest, type BloodGroup, type RequestRun } from "./radiusModel";

const GROUPS: BloodGroup[] = ["O-", "A+", "B+", "AB+"];
const OPTIONS = GROUPS.map((g) => ({ value: g, label: g.replace("-", "−") }));
const UNITS = 2;
// One fixed map, so donors stay put between requests: O− must widen to 15 km, A+ fills at 8 km.
const MAP_SEED = 31;
const WAVE_MS = 1300;
const C = 200; // map centre
const PX_PER_KM = 180 / 16;

function outcome(run: RequestRun) {
  const n = run.committed.length;
  return run.filled
    ? `Filled in the ${WAVES_KM[run.filledInWave!]} km wave: ${n} of ${run.units} units committed; remaining alerts withdrawn.`
    : `Not filled within 15 km: ${n} of ${run.units} units committed. The request stays open.`;
}

export default function RadiusFigure() {
  const [group, setGroup] = useState<BloodGroup>("A+");
  const [run, setRun] = useState<RequestRun | null>(null);
  const [shown, setShown] = useState(0); // waves revealed
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  function send() {
    window.clearInterval(timer.current);
    const next = simulateRequest(group, UNITS, MAP_SEED);
    setRun(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(next.waves.length);
      return;
    }
    setShown(1);
    timer.current = window.setInterval(() => {
      setShown((n) => {
        if (n + 1 >= next.waves.length) window.clearInterval(timer.current);
        return Math.min(n + 1, next.waves.length);
      });
    }, WAVE_MS);
  }

  function choose(next: BloodGroup) {
    window.clearInterval(timer.current);
    setGroup(next);
    setRun(null);
    setShown(0);
  }

  const waves = run?.waves.slice(0, shown) ?? [];
  const alerted = new Set(waves.flatMap((w) => w.alerted));
  const accepted = new Set(waves.flatMap((w) => w.accepted));
  const current = waves[waves.length - 1];
  const done = run !== null && shown === run.waves.length;

  return (
    <figure data-figure="lifeline" className="border border-rule bg-card">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule p-5">
        <Segmented legend="Recipient blood group" name="recipient" options={OPTIONS} value={group} onChange={choose} />
        <button type="button" onClick={send} className="bg-copper px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink">
          Send request
        </button>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_13rem] md:items-center">
        <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-[26rem]" aria-hidden="true">
          {WAVES_KM.map((km) => (
            <g key={km}>
              <circle cx={C} cy={C} r={km * PX_PER_KM} fill="none" className="stroke-rule" strokeDasharray="3 4" />
              <text x={C + 4} y={C - km * PX_PER_KM - 4} className="fill-faint font-mono text-[10px]">
                {km} km
              </text>
            </g>
          ))}
          {current && (
            <circle
              key={`${run!.group}-${shown}`}
              cx={C}
              cy={C}
              r={current.km * PX_PER_KM}
              className="wave fill-copper/5 stroke-copper"
              style={{ transformOrigin: `${C}px ${C}px` }}
            />
          )}
          {(run?.donors ?? simulateRequest(group, UNITS, MAP_SEED).donors).map((d) => {
            const fits = d.eligible && canDonate(d.group, group);
            const x = C + d.x * PX_PER_KM;
            const y = C + d.y * PX_PER_KM;
            return (
              <g key={d.id}>
                {alerted.has(d.id) && <circle cx={x} cy={y} r={7} fill="none" className="stroke-copper" />}
                <circle
                  cx={x}
                  cy={y}
                  r={accepted.has(d.id) ? 5 : 3}
                  className={accepted.has(d.id) ? "fill-pine" : fits ? "fill-ink-soft" : "fill-rule"}
                />
              </g>
            );
          })}
          <rect x={C - 5} y={C - 5} width={10} height={10} className="fill-ink" />
          <text x={C + 9} y={C + 4} className="fill-ink font-mono text-[10px]">
            hospital
          </text>
        </svg>

        <ul className="space-y-2 text-xs text-muted">
          <li className="flex items-center gap-2"><span className="size-2 rounded-full bg-ink-soft" /> Compatible and eligible</li>
          <li className="flex items-center gap-2"><span className="size-2 rounded-full bg-rule" /> Incompatible or not yet eligible</li>
          <li className="flex items-center gap-2"><span className="size-3 rounded-full border border-copper" /> Alerted</li>
          <li className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-pine" /> Accepted, unit committed</li>
          <li className="pt-2 text-faint">Request: {UNITS} units of {group.replace("-", "−")}</li>
        </ul>
      </div>

      <p role="status" aria-live="polite" className="flex min-h-12 flex-wrap items-center gap-x-3 border-t border-rule px-5 py-2 text-sm text-ink">
        {current && (
          <>
            <span className="font-mono text-xs text-faint">
              Wave {shown} · {current.km} km
            </span>
            <span>
              {current.alerted.length} alerted, {current.accepted.length} accepted
            </span>
            {done && <span className={`font-medium ${run!.filled ? "text-pine" : "text-copper"}`}>{outcome(run!)}</span>}
          </>
        )}
      </p>
      <figcaption className="border-t border-rule px-5 py-3 text-xs text-faint">
        In development. A model of the matching rules on an abstract map: blood-group compatibility, donation-interval
        eligibility, and alert waves at 3, 8 and 15 km that stop once enough units are committed.
      </figcaption>
    </figure>
  );
}
