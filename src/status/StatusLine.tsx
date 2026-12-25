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

const tone = (line: string) =>
  line.includes(" · operational") ? "bg-green-600" : line.includes(" · down") ? "bg-red-600" : line.includes(" · degraded") ? "bg-copper" : "bg-faint";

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

  return (
    <div data-no-print className="space-y-1">
      <ul className="space-y-1">
        {statusLines(state.feed, state.at).map((l) => (
          <li key={l} className="flex items-center gap-2">
            <span aria-hidden className={`size-2 shrink-0 rounded-full ${tone(l)}`} />
            {l}
          </li>
        ))}
      </ul>
      <a href={STATUS_PAGE} target="_blank" rel="noreferrer" className="block w-fit ml-auto underline decoration-rule underline-offset-2 hover:text-ink">
        Source - PulseBoard
      </a>
    </div>
  );
}
