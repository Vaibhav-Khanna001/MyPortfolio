import { PageHeader, Block, Container, Tag } from "../components/ui";
import ProjectCard from "../components/ProjectCard";
import { flagshipProjects, secondaryProjects } from "../content/projects";
import { ArrowUpRight } from "lucide-react";

export default function Work() {
  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Systems I built, and what each one taught me"
        lede="Four projects with full case studies, then shorter pieces built to learn something specific. Employer code is not linked here."
      />

      <Block label="Case studies" bordered={false}>
        <div className="-mt-4">
          {flagshipProjects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </Block>

      <section className="border-t border-rule py-16 md:py-20">
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="label">Also built</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">Compilers, judges, models and fundamentals</h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted">
              Narrower in scope, each built around one thing I wanted to understand properly.
            </p>
          </div>

          <ul className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
            {secondaryProjects.map((p) => {
              const Tagged = p.href ? "a" : "div";
              return (
                <li key={p.name} className="contents">
                  <Tagged
                    {...(p.href ? { href: p.href, target: "_blank", rel: "noreferrer" } : {})}
                    className="group flex flex-col bg-card p-6 transition-colors hover:bg-paper-2/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl">{p.name}</h3>
                        <p className="mt-0.5 text-xs text-copper">{p.tagline}</p>
                      </div>
                      {p.href && (
                        <ArrowUpRight
                          className="size-4 shrink-0 text-faint transition-colors group-hover:text-copper"
                          aria-hidden
                        />
                      )}
                    </div>
                    <p className="mt-4 flex-1 text-pretty text-sm leading-relaxed text-muted">{p.description}</p>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {p.stack.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-faint">
                      <span>{p.category}</span>
                      <span>{p.year}</span>
                    </div>
                  </Tagged>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
}
