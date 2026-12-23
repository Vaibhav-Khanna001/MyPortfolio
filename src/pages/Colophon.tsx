import { PageHeader, Container } from "../components/ui";

const sections: { title: string; items: string[] }[] = [
  {
    title: "Stack",
    items: [
      "React 19 and TypeScript in strict mode, built with Vite.",
      "React Router's data router, which is what lets page changes run as native view transitions.",
      "Tailwind CSS v4. Every colour is a named token, and ink mode swaps the token values rather than the classes.",
      "Newsreader for headings, Inter for text, JetBrains Mono for code and labels.",
    ],
  },
  {
    title: "Loading",
    items: [
      "Home ships in the first script. Every other page loads the first time it is visited.",
      "Each case-study figure loads only on its own page, and the command palette only when first opened.",
      "SQL in the case studies is highlighted when the site is built, so no highlighter reaches the browser.",
      "The background terrain on Home is one pre-generated SVG, drawn from seeded noise with d3-contour.",
      "The Home script has a 120 KB gzip budget. A check after every build fails if it is exceeded.",
    ],
  },
  {
    title: "Figures",
    items: [
      "Each figure is driven by a small seeded model, not a scripted animation. The page plays back what the model computes.",
      "Every model has unit tests. The QueueZero race, for example, is tested to always double-book in its naive mode, so the demonstration can never pass by accident.",
      "The Ledgerly explorer reads the benchmark numbers published in that project's README.",
    ],
  },
  {
    title: "Accessibility",
    items: [
      "Reduced-motion settings turn off page transitions, the terrain's pointer response and figure animations.",
      "The command palette is fully keyboard driven and announces its results to screen readers.",
      "Text and background token pairs are tested against WCAG AA contrast in both paper and ink modes.",
      "Ink mode follows the system setting until a visitor chooses one. Printing produces a clean black-on-white copy with link addresses written out.",
    ],
  },
  {
    title: "Testing",
    items: [
      "Unit tests with Vitest for content rules, figure models and colour contrast.",
      "Browser tests with Playwright against the development server, with React's StrictMode on. Any page error or console error fails a test.",
      "A content check runs before each commit: slugs, links, sources for every headline number, and a stale-file check on generated code.",
    ],
  },
  {
    title: "Live status",
    items: [
      "The status line in the footer reads the public status feed of PulseBoard, another project on this site, and reports only checks under an hour old.",
    ],
  },
];

export default function Colophon() {
  return (
    <>
      <PageHeader
        eyebrow="Colophon"
        title="How this site is built"
        lede="The choices behind this site, for anyone who wants to look under the hood."
      />
      <section className="py-16 md:py-20">
        <Container>
          <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="label">{s.title}</h2>
                <ul className="mt-4 space-y-3 border-t border-rule pt-4 text-[15px] leading-relaxed text-ink-soft">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
