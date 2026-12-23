import { Mail, Phone, MapPin } from "lucide-react";
import { PageHeader, Container } from "../components/ui";
import { profile } from "../content/profile";
import { Github, Linkedin } from "../components/BrandIcons";

const channels = [
  { Icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { Icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
  { Icon: Github, label: "GitHub", value: "Vaibhav-Khanna001", href: profile.links.github },
  { Icon: Linkedin, label: "LinkedIn", value: "thevaibhavkhanna", href: profile.links.linkedin },
];

export default function Contact() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        lede="Open to software engineering roles. The fastest way to reach me is email."
      />

      <section className="py-16 md:py-20">
        <Container>
          <ul className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
            {channels.map(({ Icon, label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="flex items-center gap-4 bg-card p-6 transition-colors hover:bg-paper-2/50"
                >
                  <Icon className="size-4 shrink-0 text-copper" />
                  <span className="min-w-0">
                    <span className="label block">{label}</span>
                    <span className="mt-1 block truncate text-ink">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-rule pt-6">
            <p className="inline-flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4 text-faint" aria-hidden /> {profile.location}
            </p>
            <a
              href={profile.links.resume}
              className="border border-ink px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              Download résumé
            </a>
          </div>
        </Container>
      </section>
    </>
  );
}
