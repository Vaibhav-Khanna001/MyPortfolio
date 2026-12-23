/**
 * A timing model of two booking flows racing for one slot. Times are simulated milliseconds;
 * the view scales them to an animation.
 *
 * naive:       read the slot, then write. Every request that reads before the first write
 *              commits sees the slot as AVAILABLE and books it.
 * conditional: one UPDATE ... WHERE status = 'AVAILABLE'. Requests serialise on the row lock;
 *              the first commits, each later one re-checks the WHERE clause and updates 0 rows.
 */
export type RaceMode = "naive" | "conditional";
export type RaceRequest = { id: number; readMs: number; resolveMs: number; outcome: 201 | 409 };
export type RaceResult = {
  mode: RaceMode;
  requests: RaceRequest[];
  created: number;
  conflicts: number;
  durationMs: number;
};

const JITTER_MS = 30; // spread of arrival times
const WRITE_MS = 15; // read-to-commit time of one booking
const RECHECK_MS = 2; // a waiting request re-evaluating the WHERE clause after the lock frees

/** mulberry32: small, fast, seedable PRNG, so a run is reproducible from its seed. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateRace(mode: RaceMode, seed: number, count = 25): RaceResult {
  const rand = mulberry32(seed);
  const reads = Array.from({ length: count }, () => rand() * JITTER_MS);
  const firstRead = Math.min(...reads);
  const firstCommit = firstRead + WRITE_MS;
  const winner = reads.indexOf(firstRead);

  const requests: RaceRequest[] = reads.map((readMs, id) => {
    if (mode === "naive") {
      return { id, readMs, resolveMs: readMs + WRITE_MS, outcome: readMs < firstCommit ? 201 : 409 };
    }
    if (id === winner) return { id, readMs, resolveMs: firstCommit, outcome: 201 };
    return { id, readMs, resolveMs: Math.max(readMs, firstCommit) + RECHECK_MS, outcome: 409 };
  });

  const created = requests.filter((r) => r.outcome === 201).length;
  return {
    mode,
    requests,
    created,
    conflicts: count - created,
    durationMs: Math.max(...requests.map((r) => r.resolveMs)),
  };
}
