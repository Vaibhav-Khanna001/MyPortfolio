import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Container, Tag } from "../components/ui";
import { evidenceFor } from "../content/evidence";
import { skills, principles } from "../content/skills";
import { publication, achievements } from "../content/extras";

const depthTone = { Production: "pine", Working: "copper", Exploring: "default" } as const;

export default function About() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="How I work, and what I know well"
        lede="A shorter list, graded honestly, is more useful to you than a long one."
      />

      <section className="border-b border-rule py-16 md:py-20">
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="label">Approach</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">Positions I hold, each from a specific decision</h2>
          </div>
          <ol className="grid gap-px border border-rule bg-rule md:grid-cols-2">
            {principles.map((p, i) => (
              <li key={p.title} className="bg-card p-6 md:p-7">
                <span className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-pretty text-lg leading-snug">{p.title}</h3>
                <p className="mt-2.5 text-pretty text-sm leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-b border-rule py-16 md:py-20">
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="label">Technical surface</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">Graded by depth</h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted">
              <strong className="font-medium text-ink">Production</strong> means shipped to users or run under load.{" "}
              <strong className="font-medium text-ink">Working</strong> means I have built something real with it and
              know where it breaks.
            </p>
          </div>
          <div className="grid gap-px border border-rule bg-rule md:grid-cols-2">
            {skills.map((g) => (
              <div key={g.group} className="bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg leading-snug">{g.group}</h3>
                  <Tag tone={depthTone[g.depth]}>{g.depth}</Tag>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {g.items.map((i) =>
                    evidenceFor(i).length ? (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={selected === i}
                        onClick={() => setSelected(selected === i ? null : i)}
                        className={`inline-flex items-center gap-1 rounded-sm border px-2 py-[3px] font-mono text-[11px] transition-colors ${
                          selected === i
                            ? "border-ink bg-ink text-paper"
                            : "border-copper/30 bg-copper-soft/60 text-ink-soft hover:border-copper hover:text-copper"
                        }`}
                      >
                        {i}
                        <span aria-hidden className={selected === i ? "text-paper/70" : "text-copper"}>
                          {evidenceFor(i).length}
                        </span>
                      </button>
                    ) : (
                      <Tag key={i}>{i}</Tag>
                    ),
                  )}
                </div>
                {selected && g.items.includes(selected) && (
                  <ul aria-label={`Where ${selected} was used`} className="mt-4 space-y-1.5 border-l-2 border-copper pl-3">
                    {evidenceFor(selected).map((e) => (
                      <li key={e.href + e.name} className="text-sm leading-snug">
                        <span className="label mr-2">{e.context}</span>
                        {e.href.startsWith("http") ? (
                          <a href={e.href} target="_blank" rel="noreferrer" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-copper">
                            {e.name}
                          </a>
                        ) : (
                          <Link viewTransition to={e.href} className="text-ink underline decoration-rule underline-offset-4 hover:decoration-copper">
                            {e.name}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-4 border-t border-rule-soft pt-3 text-pretty text-xs leading-relaxed text-faint">
                  {g.note}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-rule py-16 md:py-20">
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="label">Research</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">Published work</h2>
          </div>
          <article className="border border-rule bg-card p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <Tag tone="pine">{publication.status}</Tag>
              <span className="font-mono text-[11px] text-faint">{publication.role}</span>
            </div>
            <h3 className="mt-4 max-w-3xl text-pretty text-2xl leading-snug">{publication.title}</h3>
            <p className="mt-2 text-sm text-copper">{publication.venue}</p>
            <p className="mt-5 max-w-3xl text-pretty leading-relaxed text-muted">{publication.blurb}</p>
          </article>
        </Container>
      </section>

      <section className="py-16 md:py-20">
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="label">Beyond code</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">Competition and leadership</h2>
          </div>
          <dl className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
            {achievements.map((a) => (
              <div key={a.title} className="bg-card p-6">
                <p className="label">{a.category}</p>
                <dt className="mt-2.5 text-lg leading-snug">{a.title}</dt>
                <dd className="mt-1.5 text-pretty text-sm leading-relaxed text-muted">{a.detail}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
    </>
  );
}
