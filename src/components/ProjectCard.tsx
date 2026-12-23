import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Tag, Status } from "./ui";
import { Github } from "./BrandIcons";
import type { Project } from "../content/projects";

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article data-slug={project.slug} className="group grid gap-6 border-b border-rule py-10 md:grid-cols-[auto_1fr] md:gap-10">
      <div className="font-mono text-xs text-faint md:w-12 md:pt-2">{String(index + 1).padStart(2, "0")}</div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h3 className="text-2xl md:text-3xl" style={{ viewTransitionName: `project-${project.slug}` }}>
            <Link viewTransition to={`/work/${project.slug}`} className="transition-colors hover:text-copper">
              {project.name}
            </Link>
          </h3>
          <Status status={project.status} />
        </div>

        <p className="mt-1 text-sm text-copper">{project.tagline}</p>
        <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted">{project.thesis}</p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 6).map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
          {project.stack.length > 6 && <Tag>+{project.stack.length - 6}</Tag>}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Link viewTransition
            to={`/work/${project.slug}`}
            className="border-b border-ink pb-0.5 font-medium text-ink transition-colors hover:border-copper hover:text-copper"
          >
            Explore project
          </Link>
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
            >
              <ExternalLink className="size-3.5" aria-hidden /> Live
            </a>
          )}
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
            >
              <Github className="size-3.5" /> Source
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
