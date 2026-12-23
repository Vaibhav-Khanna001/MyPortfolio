import { useState } from "react";
import { flushSync } from "react-dom";
import { PageHeader, Container, Tag } from "../components/ui";
import Segmented from "../figures/Segmented";
import {
  experience,
  education,
  LAYERS,
  workId,
  type Experience,
  type WorkItem,
} from "../content/experience";

type AreaFilter = WorkItem["area"] | "All";
const AREAS: WorkItem["area"][] = [
  "Backend",
  "Database",
  "Platform",
  "Frontend",
  "Mobile",
];
const present = new Set(experience.flatMap((j) => j.work.map((w) => w.area)));
const filterOptions = [
  { value: "All" as AreaFilter, label: "All" },
  ...AREAS.filter((a) => present.has(a)).map((a) => ({
    value: a as AreaFilter,
    label: a,
  })),
];
const num = (i: number) => String(i + 1).padStart(2, "0");

/** Generic layers, top to bottom; each work item is pinned to the layers it touched. */
function LayerMap({ job, area }: { job: Experience; area: AreaFilter }) {
  return (
    <figure className="mt-10 border border-rule bg-card">
      <figcaption className="label border-b border-rule px-5 py-3">
        Where each piece of work sits
      </figcaption>
      <ol>
        {LAYERS.map((layer) => (
          <li
            key={layer}
            className="grid grid-cols-[8.5rem_1fr] items-center gap-4 border-b border-rule-soft px-5 py-3 last:border-b-0"
          >
            <span className="text-sm text-ink-soft">{layer}</span>
            <span className="flex flex-wrap gap-1.5">
              {job.work.map((w, i) =>
                w.layers?.includes(layer) ? (
                  <a
                    key={w.title}
                    href={`#${workId(w.title)}`}
                    aria-label={`${num(i)} ${w.title}`}
                    title={w.title}
                    className={`grid size-8 place-items-center border font-mono text-[11px] transition-colors ${
                      area === "All" || area === w.area
                        ? "border-copper text-copper hover:bg-copper hover:text-paper"
                        : "border-rule text-faint"
                    }`}
                  >
                    {num(i)}
                  </a>
                ) : null,
              )}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const areaTone = {
  Backend: "pine",
  Database: "pine",
  Platform: "pine",
  Frontend: "copper",
  Mobile: "copper",
} as const;

export default function ExperiencePage() {
  const [area, setArea] = useState<AreaFilter>("All");

  // Items reflow as a view transition where supported; otherwise, and under reduced motion, they just update.
  const choose = (next: AreaFilter) => {
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return setArea(next);
    document.startViewTransition(() => flushSync(() => setArea(next)));
  };

  return (
    <>
      <PageHeader
        eyebrow="Experience"
        title="What I have actually shipped"
        lede="Written at the level I can discuss publicly. Employer repositories are not linked, and internal architecture is not described."
      />

      <div className="border-b border-rule py-6">
        <Container>
          <Segmented
            legend="Filter by area"
            name="area"
            options={filterOptions}
            value={area}
            onChange={choose}
          />
        </Container>
      </div>

      {experience.map((job) => (
        <section
          key={job.company}
          className="border-b border-rule py-16 md:py-20"
        >
          <Container>
            <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
              <div className="md:sticky md:top-28 md:self-start">
                <p className="label">{job.period}</p>
                <h2 className="mt-3 text-3xl leading-tight">{job.company}</h2>
                {job.org && (
                  <p className="mt-1 text-sm text-muted">{job.org}</p>
                )}
                <p className="mt-4 text-sm text-copper">{job.role}</p>
                <p className="mt-0.5 text-sm text-faint">{job.location}</p>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {job.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-pretty leading-relaxed text-muted">
                  {job.intro}
                </p>

                {job.work.some((w) => w.layers) && (
                  <LayerMap job={job} area={area} />
                )}

                {!job.work.some((w) => area === "All" || w.area === area) && (
                  <p className="mt-10 border-t border-rule pt-6 text-sm text-muted">
                    No {area} work in this role.
                  </p>
                )}

                <ol className="mt-10 space-y-10">
                  {job.work.map((w, i) =>
                    area !== "All" && w.area !== area ? null : (
                      <li
                        key={w.title}
                        id={workId(w.title)}
                        data-work-item
                        style={{ viewTransitionName: workId(w.title) }}
                        className="scroll-mt-28 border-t border-rule pt-6 target:border-copper"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-[11px] text-faint">
                            {num(i)}
                          </span>
                          <span data-area>
                            <Tag tone={areaTone[w.area] ?? "default"}>
                              {w.area}
                            </Tag>
                          </span>
                        </div>
                        <h3 className="mt-3 text-pretty text-xl leading-snug">
                          {w.title}
                        </h3>
                        <p className="mt-2 text-pretty leading-relaxed text-ink-soft">
                          {w.summary}
                        </p>
                        <p className="mt-3 text-pretty leading-relaxed text-muted">
                          {w.detail}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {w.tech.map((t) => (
                            <Tag key={t}>{t}</Tag>
                          ))}
                        </div>
                      </li>
                    ),
                  )}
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
