/** The footer's live status, from PulseBoard's public feed. Only the "Live demos" group is ever shown. */
export const LIVE_GROUP = "Live demos";
const FRESH_MS = 60 * 60_000; // older than this, a status is not shown at all

type LiveMonitor = { name: string; status: string; lastCheckedAt: string | null };
const LABELS: Record<string, string> = { UP: "operational", DOWN: "down", DEGRADED: "degraded", PAUSED: "paused", MAINTENANCE: "under maintenance" };

/** The feed crosses a trust boundary: accept only the fields we use, with the types we expect. */
function liveMonitors(feed: unknown): LiveMonitor[] | null {
  if (typeof feed !== "object" || feed === null || !Array.isArray((feed as { monitors?: unknown }).monitors)) return null;
  const out: LiveMonitor[] = [];
  for (const m of (feed as { monitors: unknown[] }).monitors) {
    if (typeof m !== "object" || m === null) return null;
    const { name, groupName, status, lastCheckedAt } = m as Record<string, unknown>;
    if (groupName !== LIVE_GROUP) continue;
    if (typeof name !== "string" || typeof status !== "string") return null;
    if (lastCheckedAt !== null && typeof lastCheckedAt !== "string") return null;
    out.push({ name, status, lastCheckedAt });
  }
  return out;
}

const ago = (ms: number) => (ms < 60_000 ? "just now" : `${Math.floor(ms / 60_000)} min ago`);

export function statusLines(feed: "checking" | "unavailable" | unknown, now: Date): string[] {
  if (feed === "checking") return ["checking status…"];
  const monitors = feed === "unavailable" ? null : liveMonitors(feed);
  if (!monitors?.length) return ["status unavailable"];
  return monitors.map((m) => {
    const checked = m.lastCheckedAt ? Date.parse(m.lastCheckedAt) : NaN;
    const age = now.getTime() - checked;
    if (!Number.isFinite(age) || age < -60_000 || age > FRESH_MS) return `${m.name} · no recent check`;
    return `${m.name} · ${LABELS[m.status] ?? m.status.toLowerCase()} · checked ${ago(Math.max(0, age))}`;
  });
}
