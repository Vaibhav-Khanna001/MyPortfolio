import { Link } from "react-router-dom";
import HeroTerrain from "../components/HeroTerrain";
import { ArrowRight } from "lucide-react";
import { Container, Block, Stats, Tag } from "../components/ui";
import { profile, metrics } from "../content/profile";
import { flagshipProjects } from "../content/projects";
import { experience } from "../content/experience";

export default function Home() {
  const current = experience[0];
  const selected = flagshipProjects.slice(0, 3);

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-rule pt-32 pb-16 md:pt-44 md:pb-20">
        <HeroTerrain />
        <Container className="rise relative">
          <p className="label">{profile.role} · {profile.location}</p>
          <h1 className="mt-5 max-w-4xl text-balance text-5xl leading-[1.02] md:text-7xl">
            {/* Hyphenated words stay whole: "Full-" / "Stack" across two lines reads as a mistake. */}
            {profile.headline.split(" ").map((word, i) => (
              <span key={i} className={word.includes("-") ? "whitespace-nowrap" : undefined}>
                {i > 0 && " "}
                {word}
              </span>
            ))}
          </h1>
          <p className="mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-muted">{profile.summary}</p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link viewTransition
              to="/work"
              className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-pine"
            >
              Selected work <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a
              href={profile.links.resume}
              className="border border-ink px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              Résumé
            </a>
          </div>

          <dl className="mt-14 flex flex-wrap gap-x-10 gap-y-5 border-t border-rule pt-7">
            {profile.credentials.map((c) => (
              <div key={c.label}>
                <dt className="font-mono text-[11px] tracking-wide text-copper">{c.label}</dt>
                <dd className="mt-1 text-sm text-ink-soft">{c.detail}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Block label="By the numbers">
        <Stats items={metrics} />
      </Block>

      <Block
        label="Currently"
        title={current.company}
        lede={current.intro}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap gap-1.5">
            {current.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
          <Link viewTransition
            to="/experience"
            className="inline-flex items-center gap-2 border-b border-ink pb-0.5 text-sm font-medium text-ink transition-colors hover:border-copper hover:text-copper"
          >
            What I built there <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </Block>

      <Block
        label="Selected work"
        title="Three systems you can explore"
        lede="Each includes an interactive figure of its core problem, so you can see the engineering at work instead of reading about it."
      >
        <ul className="grid gap-px border border-rule bg-rule md:grid-cols-3">
          {selected.map((p) => (
            <li key={p.slug}>
              <Link viewTransition to={`/work/${p.slug}`} className="group flex h-full flex-col bg-card p-6 transition-colors hover:bg-paper-2/50">
                <h3 className="text-xl" style={{ viewTransitionName: `project-${p.slug}` }}>
                  {p.name}
                </h3>
                <p className="mt-1 text-xs text-copper">{p.tagline}</p>
                <p className="mt-4 flex-1 text-pretty text-sm leading-relaxed text-muted">{p.thesis}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors group-hover:text-copper">
                  Explore project <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link viewTransition
          to="/work"
          className="mt-8 inline-flex items-center gap-2 border-b border-ink pb-0.5 text-sm font-medium text-ink transition-colors hover:border-copper hover:text-copper"
        >
          All work <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Block>
    </>
  );
}
