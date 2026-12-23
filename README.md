# Portfolio — Vaibhav Khanna

A multi-page portfolio site. React 19 · TypeScript (strict) · Tailwind v4 · React Router · Vite.

```bash
npm install
npm run dev      # http://localhost:5180
npm run check    # type check + content integrity
npm test         # unit tests (vitest): figure models, content invariants
npm run test:e2e # browser tests (Playwright) against the dev server
npm run build    # static output in dist/
                 # (build also fails if the Home script exceeds 120 KB gzip)
```

The browser tests run against `npm run dev` on purpose: React's StrictMode only double-mounts in development, which is where effect-cleanup bugs show up. Every page fails its test on any uncaught error or `console.error`. They start their own server on port 5190 (bypassing Vite's one-server-per-project lock), so your `npm run dev` on 5180 can stay running.

## Pages

| Route | Page |
|---|---|
| `/` | Home — positioning, headline numbers, current role, three selected projects |
| `/work` | All projects: four case studies, then the shorter builds |
| `/work/:slug` | Case study — problem, approach, how it is tested, design decisions |
| `/experience` | TMRW and AlgoUniversity, itemised by what was built; education |
| `/about` | Approach, skills graded by depth, publication, achievements |
| `/contact` | Contact channels and résumé |
| `/colophon` | How the site is built: stack, loading, figures, accessibility, testing |

## Where the content lives

All copy is data, not JSX. Edit these files and the pages follow:

| File | Holds |
|---|---|
| `src/content/profile.ts` | Name, headline, links, credential chips, the four headline metrics |
| `src/content/projects.ts` | Four case studies (`/work/:slug`) and the secondary project grid |
| `src/content/experience.ts` | Jobs, their itemised `work` entries, and education |
| `src/content/skills.ts` | Skill groups with depth tiers, and the approach principles |
| `src/content/extras.ts` | Publication, achievements, leadership |

`npm run check` fails on a duplicate or malformed slug, a stat row that is not four wide, a case study with fewer than three decisions, a table whose rows do not match its headers, a work item missing its summary, detail or tech, or a non-HTTPS external link. Those are the failures TypeScript cannot see.

## Interactive figures

Case studies can carry a figure, loaded only on that page:

| Folder | Figure |
|---|---|
| `src/figures/queuezero/` | Booking race: 25 requests for one slot, check-then-write vs conditional `UPDATE` |
| `src/figures/ledgerly/` | Benchmark explorer over the README's measured results, and a balanced-posting check |

To add one: write the logic as a plain module with a unit test next to it (`*Model.ts` / `*.test.ts`), build the view as a default-exported component, then register it by slug in `src/figures/registry.ts`. The case study page picks it up and lazy-loads it. Figures show only numbers from `src/content/` or produced by their model, use the palette tokens, and skip straight to the final state under `prefers-reduced-motion`.

Press **⌘K** (Ctrl K) anywhere for the command palette. It is loaded on first open.

## Live status line

The footer shows the live demos' status from [PulseBoard](https://pulseboard-kpt0.onrender.com/status)'s public feed (`VITE_STATUS_URL` in `.env.production`). Only monitors in PulseBoard's **Live demos** group are shown, and a status is never shown unless it was checked within the last hour. Otherwise the line reads "no recent check" or "status unavailable". The feed is fetched once per page load with a 20 s timeout, because PulseBoard's free tier sleeps.

For the browser to read the feed, PulseBoard's `STATUS_ALLOWED_ORIGINS` (set on its Render API service) must include this site's origin. Until it does, the line honestly reads "status unavailable".

## Design

Palette is **Ink & Copper** — warm bone paper (`--color-paper`), warm near-black ink, deep pine as primary and burnt copper as accent. Type is Newsreader for display, Inter for body, JetBrains Mono for labels and code. All tokens are defined in the `@theme` block at the top of `src/index.css`; changing the palette means editing that block only.

**Ink mode** is the same palette inverted: the `[data-theme="ink"]` block in `src/index.css` redefines the tokens. It follows the system setting until a visitor picks one in the nav or ⌘K; the choice is kept in `localStorage`, and an inline script in `index.html` applies it before first paint so there is no flash. `src/theme.test.ts` checks every text/background pair against WCAG AA in both modes.

**Print** produces a black-on-white copy: navigation, figures' controls, the terrain and the preview panel are hidden, and external link addresses are written out after each link.

**Code highlighting** happens at build time. `scripts/highlight-code.ts` runs Shiki over each case study's code and writes `src/content/highlighted.ts`; token colours are CSS variables mapped to the palette, so they follow ink mode. After changing a code sample, rerun `node --experimental-strip-types scripts/highlight-code.ts`; `npm run check` fails until you do.

## Deploying

Static site. SPA rewrites are already configured:

- **Vercel** — `vercel.json`. Build `npm run build`, output `dist`.
- **Render** — `render.yaml` (New → Blueprint → this repo). Static site, Node 24, SPA rewrite, long-lived caching for `/assets`. Render does not read `_redirects`.
- **Netlify** — `public/_redirects`.
- **GitHub Pages** — needs `base: '/<repo>/'` in `vite.config.ts`, and `createBrowserRouter` must become `createHashRouter` in `src/App.tsx`.

The site lives at https://vaibhav-khanna-portfolio.onrender.com (`profile.site`). The canonical link is set per route by `Canonical` in `src/App.tsx`, not in `index.html`: the same HTML is served for every route, so a static tag would tell search engines every page is the home page.

## Not included, deliberately

Employer repositories (`gitlab.tmrw.in`, `TMRW-ABFRL`) are never linked and their internal architecture is not described. The experience page states what was built and why, at the level that can be discussed publicly.
