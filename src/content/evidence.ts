import { flagshipProjects, secondaryProjects } from "./projects";
import { experience, workId } from "./experience";

export type Evidence = { kind: "case" | "project" | "work"; name: string; href: string; context: string };

/** "NestJS 12 (ESM)" → ["nestjs"], "PostgreSQL 17 + PostGIS 3.5" → ["postgresql", "postgis"]. Versions only; no synonyms. */
export function normalizeSkill(raw: string): string[] {
  return raw.split("+").map((part) =>
    part
      .replace(/\(.*?\)/g, "")
      .replace(/\s+v?\d[\d.]*\b/g, "")
      .replace(/\.js\b/gi, "")
      .trim()
      .toLowerCase(),
  );
}

const matches = (skill: string, list: string[]) => {
  const wanted = new Set(normalizeSkill(skill));
  return list.some((entry) => normalizeSkill(entry).some((n) => wanted.has(n)));
};

/** Where a skill was actually used: case studies and projects by `stack`, work items by `tech`. */
export function evidenceFor(skill: string): Evidence[] {
  return [
    ...flagshipProjects
      .filter((p) => matches(skill, p.stack))
      .map((p) => ({ kind: "case" as const, name: p.name, href: `/work/${p.slug}`, context: "Case study" })),
    ...secondaryProjects
      .filter((p) => matches(skill, p.stack))
      .map((p) => ({ kind: "project" as const, name: p.name, href: p.href ?? "/work", context: "Project" })),
    ...experience.flatMap((job) =>
      job.work
        .filter((w) => matches(skill, w.tech))
        .map((w) => ({
          kind: "work" as const,
          name: w.title,
          href: `/experience#${workId(w.title)}`,
          context: job.company.split(" — ")[0],
        })),
    ),
  ];
}
