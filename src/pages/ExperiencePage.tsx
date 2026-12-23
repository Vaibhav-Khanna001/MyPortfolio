import { PageHeader, Container, Tag } from "../components/ui";
import { experience, education } from "../content/experience";

const areaTone = {
  Backend: "pine",
  Database: "pine",
  Platform: "pine",
  Frontend: "copper",
  Mobile: "copper",
} as const;

export default function ExperiencePage() {
  return (
    <>
      <PageHeader
        eyebrow="Experience"
        title="What I have actually shipped"
        lede="Written at the level I can discuss publicly. Employer repositories are not linked, and internal architecture is not described."
      />

      {experience.map((job) => (
        <section key={job.company} className="border-b border-rule py-16 md:py-20">
          <Container>
            <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
              <div className="md:sticky md:top-28 md:self-start">
                <p className="label">{job.period}</p>
                <h2 className="mt-3 text-3xl leading-tight">{job.company}</h2>
                {job.org && <p className="mt-1 text-sm text-muted">{job.org}</p>}
                <p className="mt-4 text-sm text-copper">{job.role}</p>
                <p className="mt-0.5 text-sm text-faint">{job.location}</p>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {job.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-pretty leading-relaxed text-muted">{job.intro}</p>

                <ol className="mt-10 space-y-10">
                  {job.work.map((w, i) => (
                    <li key={w.title} className="border-t border-rule pt-6">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                        <Tag tone={areaTone[w.area] ?? "default"}>{w.area}</Tag>
                      </div>
                      <h3 className="mt-3 text-pretty text-xl leading-snug">{w.title}</h3>
                      <p className="mt-2 text-pretty leading-relaxed text-ink-soft">{w.summary}</p>
                      <p className="mt-3 text-pretty leading-relaxed text-muted">{w.detail}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {w.tech.map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Container>
        </section>
      ))}

      <section className="py-16 md:py-20">
        <Container>
          <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <p className="label">{education.period}</p>
              <h2 className="mt-3 text-3xl leading-tight">Education</h2>
            </div>
            <div>
              <h3 className="text-xl">{education.institute}</h3>
              <p className="mt-1.5 text-sm text-copper">{education.degree}</p>
              <p className="mt-0.5 text-sm text-muted">CGPA {education.cgpa}</p>
              <p className="mt-6 label">Relevant coursework</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {education.coursework.map((c) => (
                  <Tag key={c}>{c}</Tag>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
