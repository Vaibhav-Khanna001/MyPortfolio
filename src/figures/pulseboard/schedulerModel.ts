import { mulberry32 } from "../random";

/**
 * PulseBoard's scheduler, reduced to its coordination problem. Every tick (5 s) each replica asks PostgreSQL
 * for due monitors and claims them in one statement. With FOR UPDATE SKIP LOCKED a row another replica has
 * locked is skipped; without locking, replicas whose read lands before another's commit see the same rows.
 */
export const REPLICAS = ["A", "B", "C"] as const;
export type Replica = (typeof REPLICAS)[number];

/** 16 monitors; `every` is the check interval in ticks (1 tick = 5 s). */
export const MONITORS = Array.from({ length: 16 }, (_, id) => ({ id, every: [1, 2, 3, 6][id % 4] }));
export const TICKS = 12; // one minute
const READ_SPREAD = 4; // replicas wake within this window of the tick (arbitrary units)
const WORK = 1; // time between a replica's read and its commit

export type Claim = { replica: Replica; monitors: number[]; skipped: number[] };
export type Tick = { tick: number; claims: Claim[]; doubled: number[] };
export type Schedule = { locking: boolean; ticks: Tick[]; checkedTwice: number };

export function simulateSchedule(locking: boolean, seed: number): Schedule {
  const rand = mulberry32(seed);
  const nextDue = MONITORS.map((m) => Math.floor(rand() * m.every));
  const ticks: Tick[] = [];
  let checkedTwice = 0;

  for (let tick = 0; tick < TICKS; tick++) {
    const due = MONITORS.filter((m) => nextDue[m.id] <= tick).map((m) => m.id);
    const order = REPLICAS.map((replica) => ({ replica, read: rand() * READ_SPREAD })).sort((a, b) => a.read - b.read);
    const committedAt = new Map<number, number>(); // monitor → earliest commit time this tick
    const claimedBy = new Map<number, number>(); // monitor → times claimed this tick
    const claims: Claim[] = [];

    for (const { replica, read } of order) {
      if (locking) {
        // Rows already claimed this tick are locked (then updated): SKIP LOCKED passes over them.
        const skipped = due.filter((id) => claimedBy.has(id));
        const mine = due.filter((id) => !claimedBy.has(id));
        // Each replica takes a share; the last one takes whatever is left so nothing due is starved.
        const share = replica === order[order.length - 1].replica ? mine : mine.slice(0, Math.ceil(mine.length / 2));
        share.forEach((id) => claimedBy.set(id, 1));
        claims.push({ replica, monitors: share, skipped });
      } else {
        // Plain SELECT: a row still looks due unless an earlier claimer already committed its new next_due.
        const visible = due.filter((id) => !(committedAt.has(id) && committedAt.get(id)! <= read));
        for (const id of visible) {
          claimedBy.set(id, (claimedBy.get(id) ?? 0) + 1);
          if (!committedAt.has(id)) committedAt.set(id, read + WORK);
        }
        claims.push({ replica, monitors: visible, skipped: [] });
      }
    }

    const doubled = [...claimedBy].filter(([, n]) => n > 1).map(([id]) => id);
    checkedTwice += [...claimedBy.values()].reduce((sum, n) => sum + n - 1, 0);
    for (const id of claimedBy.keys()) nextDue[id] = tick + MONITORS[id].every;
    ticks.push({ tick, claims: claims.sort((a, b) => a.replica.localeCompare(b.replica)), doubled });
  }
  return { locking, ticks, checkedTwice };
}
