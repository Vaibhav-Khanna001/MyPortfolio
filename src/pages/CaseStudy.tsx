import { Suspense, useId, type ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { highlighted } from "../content/highlighted";
import { Container, Tag, CodeBlock, Status, Stats } from "../components/ui";
import { Github } from "../components/BrandIcons";
import { flagshipProjects } from "../content/projects";
import { figures } from "../figures/registry";
import FigureBoundary from "../figures/FigureBoundary";

export default function CaseStudy() {
  const { slug } = useParams();
  const project = flagshipProjects.find((p) => p.slug === slug);
  if (!project) return <Navigate to="/work" replace />;

  const Figure = figures[project.slug];
  const next = flagshipProjects[(flagshipProjects.findIndex((p) => p.slug === slug) + 1) % flagshipProjects.length];

  return (
    <article>
      <header className="border-b border-rule pt-28 pb-12 md:pt-36">
        <Container>
          <Link viewTransition
            to="/work"
            className="label inline-flex items-center gap-2 transition-colors hover:text-copper"
          >
            <ArrowLeft className="size-3.5" aria-hidden /> Work
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-5">
            <h1 className="text-5xl leading-none md:text-7xl" style={{ viewTransitionName: `project-${project.slug}` }}>
              {project.name}
            </h1>
            <Status status={project.status} />
          </div>
          <p className="mt-3 text-lg text-copper">{project.tagline}</p>
          <p className="mt-7 max-w-3xl text-pretty text-lg leading-relaxed text-ink-soft">{project.thesis}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {project.links.demo && (
              <a
                href={project.links.demo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-pine"
              >
                <ExternalLink className="size-4" aria-hidden /> Live demo
              </a>
            )}
            {project.links.github ? (
              <a
                href={project.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-ink px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <Github className="size-4" /> Source
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 border border-rule px-4 py-2.5 text-sm text-faint">
                <Lock className="size-4" aria-hidden /> Private repository
              </span>
            )}
          </div>
          {project.links.note && <p className="mt-3 max-w-xl text-xs leading-relaxed text-faint">{project.links.note}</p>}
        </Container>
      </header>

      <section className="border-b border-rule py-12">
        <Container>
          <Stats items={project.stats} />
        </Container>
      </section>

      <Section n="01" title="The problem">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <p className="text-pretty font-display text-xl leading-snug text-ink md:text-2xl lg:text-[1.75rem]">{project.problem}</p>
          <div className="border-t border-rule pt-5 lg:border-t-0 lg:border-l lg:pt-1 lg:pl-8">
            <p className="label">Built with</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section n="02" title="Approach">
        <div className="grid gap-6 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <h3 className="text-balance text-3xl leading-tight md:text-4xl">{project.deepDive.title}</h3>
          <div className="space-y-4">
            {project.deepDive.body.map((para) => (
              <p key={para.slice(0, 40)} className="text-pretty leading-relaxed text-ink-soft">
                {para}
              </p>
            ))}
          </div>
        </div>

        {Figure && (
          <div className="mt-12">
            {/* Fixed-height placeholder so the page does not jump when the figure arrives. */}
            <FigureBoundary>
              <Suspense fallback={<div className="h-80 border border-rule bg-card" aria-hidden />}>
                <Figure />
              </Suspense>
            </FigureBoundary>
          </div>
        )}

        {project.table && (
          <div className="mt-10 overflow-x-auto border border-rule">
            <table className="w-full border-collapse text-sm">
              <caption className="border-b border-rule bg-paper-2/60 px-4 py-2.5 text-left font-mono text-[11px] text-faint">
                {project.table.caption}
              </caption>
              <thead>
                <tr className="border-b border-rule bg-card">
                  {project.table.headers.map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap text-ink-soft">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-card font-mono text-[13px]">
                {project.table.rows.map((row, i) => (
                  <tr key={i} className="border-b border-rule-soft last:border-0">
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`px-4 py-2.5 whitespace-nowrap ${
                          row[1].includes("ordered-row-lock") ? "text-pine" : "text-muted"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
          {project.deepDive.code && (
            <div className="min-w-0">
              <CodeBlock caption={project.deepDive.code.caption} source={project.deepDive.code.source} html={highlighted[project.slug]} />
            </div>
          )}
          <aside className={`border-l-2 border-pine bg-pine-soft/60 px-5 py-4 ${project.deepDive.code ? "" : "lg:col-span-2"}`}>
            <p className="label text-pine">How it is tested</p>
            <p className="mt-2 max-w-3xl text-pretty text-sm leading-relaxed text-ink-soft">{project.deepDive.proof}</p>
          </aside>
        </div>
      </Section>

      <Section n="03" title="Design decisions">
        <ol className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {project.decisions.map((d, i) => (
            <li key={d.title} className="border-t border-rule pt-5">
              <span className="font-mono text-[11px] text-copper">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 text-pretty text-xl leading-snug">{d.title}</h3>
              <p className="mt-2.5 text-pretty text-[15px] leading-relaxed text-ink-soft">{d.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <nav className="py-12" aria-label="Case study navigation">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-5">
            <Link viewTransition to="/work" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
              <ArrowLeft className="size-4" aria-hidden /> All work
            </Link>
            <Link viewTransition to={`/work/${next.slug}`} className="group text-right">
              <span className="label block">Next case study</span>
              <span className="mt-1 inline-flex items-center gap-2 font-display text-2xl text-ink transition-colors group-hover:text-copper">
                {next.name} <ArrowRight className="size-5" aria-hidden />
              </span>
            </Link>
          </div>
        </Container>
      </nav>
    </article>
  );
}

/** A case-study section: numbered label and rule above, content across the full width. */
function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="border-b border-rule py-14 md:py-20">
      <Container>
        <div className="flex items-center gap-4">
          <h2 id={id} className="label shrink-0">
            <span className="mr-3 text-copper" aria-hidden>{n}</span>
            {title}
          </h2>
          <span className="h-px flex-1 bg-rule" aria-hidden />
        </div>
        <div className="mt-8 md:mt-10">{children}</div>
      </Container>
    </section>
  );
}
