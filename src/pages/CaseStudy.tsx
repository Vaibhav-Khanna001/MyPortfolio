import { Suspense } from "react";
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
      <header className="border-b border-rule pt-32 pb-14 md:pt-40">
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

      <section className="border-b border-rule py-14 md:py-16">
        <Container>
          <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
            <h2 className="label md:pt-1">The problem</h2>
            <div>
              <p className="max-w-2xl text-pretty leading-relaxed text-muted">{project.problem}</p>
              <div className="mt-7 flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-rule py-14 md:py-16">
        <Container>
          <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
            <h2 className="label md:pt-1">Approach</h2>
            <div>
              <h3 className="max-w-2xl text-balance text-2xl leading-snug md:text-3xl">{project.deepDive.title}</h3>
              <div className="mt-6 max-w-2xl space-y-4">
                {project.deepDive.body.map((para) => (
                  <p key={para.slice(0, 40)} className="text-pretty leading-relaxed text-muted">
                    {para}
                  </p>
                ))}
              </div>

              {Figure && (
                <div className="mt-8">
                  {/* Fixed-height placeholder so the page does not jump when the figure arrives. */}
                  <FigureBoundary>
                    <Suspense fallback={<div className="h-80 border border-rule bg-card" aria-hidden />}>
                      <Figure />
                    </Suspense>
                  </FigureBoundary>
                </div>
              )}

              {project.deepDive.code && (
                <div className="mt-8 max-w-2xl">
                  <CodeBlock caption={project.deepDive.code.caption} source={project.deepDive.code.source} html={highlighted[project.slug]} />
                </div>
              )}

              {project.table && (
                <div className="mt-8 overflow-x-auto border border-rule">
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

              <div className="mt-8 max-w-2xl border-l-2 border-pine bg-pine-soft/60 px-5 py-4">
                <p className="label text-pine">How it is tested</p>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-soft">{project.deepDive.proof}</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-rule py-14 md:py-16">
        <Container>
          <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
            <h2 className="label md:pt-1">Design decisions</h2>
            <ol className="space-y-8">
              {project.decisions.map((d, i) => (
                <li key={d.title} className="border-t border-rule pt-5">
                  <span className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 max-w-2xl text-pretty text-xl leading-snug">{d.title}</h3>
                  <p className="mt-2.5 max-w-2xl text-pretty leading-relaxed text-muted">{d.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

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
