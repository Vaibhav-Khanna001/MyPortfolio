import { useEffect, useState } from "react";
import { statusLines } from "./lines";

const URL = import.meta.env.VITE_STATUS_URL as string | undefined;
const STATUS_PAGE = "https://pulseboard-kpt0.onrender.com/status";

// One request per page load, shared by every mount. PulseBoard's free tier can take ~1 min to wake.
let feed: Promise<unknown> | null = null;
const load = () =>
  (feed ??= fetch(URL!, { signal: AbortSignal.timeout(20_000) })
    .then((r) => (r.ok ? r.json() : "unavailable"))
    .catch(() => "unavailable"));

type State = { feed: unknown; at: Date };

export default function StatusLine() {
  const [state, setState] = useState<State>(() => ({ feed: URL ? "checking" : "unavailable", at: new Date() }));

  useEffect(() => {
    if (!URL) return;
    let live = true;
    load().then((f) => live && setState({ feed: f, at: new Date() }));
    return () => {
      live = false;
    };
  }, []);

  const lines = statusLines(state.feed, state.at);
  const tone = lines.some((l) => / · (down|degraded)/.test(l))
    ? "bg-copper"
    : lines.some((l) => l.includes(" · operational"))
      ? "bg-pine"
      : "bg-faint";

  return (
    <p data-no-print className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span aria-hidden className={`size-1.5 rounded-full ${tone}`} />
      {lines.map((l) => (
        <span key={l}>{l}</span>
      ))}
      <a href={STATUS_PAGE} target="_blank" rel="noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink">
        via PulseBoard
      </a>
    </p>
  );
}
