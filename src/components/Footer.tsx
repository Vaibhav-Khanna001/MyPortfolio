import { Link } from "react-router-dom";
import { Container } from "./ui";
import { profile } from "../content/profile";
import { Github, Linkedin } from "./BrandIcons";
import StatusLine from "../status/StatusLine";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-paper-2/50">
      <Container className="py-14">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-sm">
            <p className="font-display text-2xl text-ink">Vaibhav Khanna</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Software Development Engineer · {profile.location}
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-4 inline-block border-b border-copper/40 pb-0.5 text-sm text-copper transition-colors hover:border-copper"
            >
              {profile.email}
            </a>
          </div>

          <div className="flex gap-14">
            <nav aria-label="Footer">
              <p className="label">Pages</p>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  { to: "/work", label: "Work" },
                  { to: "/experience", label: "Experience" },
                  { to: "/about", label: "About" },
                  { to: "/contact", label: "Contact" },
                  { to: "/colophon", label: "Colophon" },
                ].map((l) => (
                  <li key={l.to}>
                    <Link viewTransition to={l.to} className="text-muted transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="label">Elsewhere</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"
                  >
                    <Github className="size-3.5" /> GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={profile.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"
                  >
                    <Linkedin className="size-3.5" /> LinkedIn
                  </a>
                </li>
                <li>
                  <a href={profile.links.resume} className="text-muted transition-colors hover:text-ink">
                    Résumé (PDF)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5 font-mono text-[11px] text-faint">
          <span>© {YEAR} Vaibhav Khanna</span>
          <StatusLine />
        </div>
      </Container>
    </footer>
  );
}
