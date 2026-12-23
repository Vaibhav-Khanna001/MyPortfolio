import { Container } from "./ui";

/** Shown inside the site shell when a page fails, most often a stale tab asking for a chunk a redeploy removed. */
export default function RouteError() {
  return (
    <Container className="pt-40 pb-24">
      <p className="label">Error</p>
      <h1 className="mt-4 text-4xl md:text-5xl">This page didn't load</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-muted">
        The site may have been updated while this tab was open. Reloading fetches the current version.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 bg-ink px-5 py-3 text-sm text-paper transition-colors hover:bg-copper"
      >
        Reload
      </button>
    </Container>
  );
}
