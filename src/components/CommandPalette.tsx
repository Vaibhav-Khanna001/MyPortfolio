import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import { profile } from "../content/profile";
import { flagshipProjects, secondaryProjects } from "../content/projects";
import { usePalette } from "./usePalette";
import { setTheme, useTheme } from "./theme";

const pages = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/experience", label: "Experience" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/colophon", label: "Colophon" },
];

const itemClass =
  "flex cursor-pointer items-center justify-between border-l-2 border-transparent px-4 py-2.5 text-sm text-ink data-[selected=true]:border-copper data-[selected=true]:bg-paper-2";

const openTab = (href: string) => window.open(href, "_blank", "noopener,noreferrer");

export default function CommandPalette() {
  const { open, setOpen } = usePalette();
  const navigate = useNavigate();
  const theme = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Sync the native modal with state; showModal gives focus trapping and Escape for free.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const onClose = () => {
    setOpen(false);
    setQuery("");
    // The opener can be gone (mobile Search unmounts with its menu) or never focused (Safari on click):
    // fall back to the visible palette trigger so focus never drops to <body>.
    const opener = returnTo.current;
    const target =
      opener?.isConnected && opener !== document.body
        ? opener
        : [...document.querySelectorAll<HTMLElement>("[data-palette-return]")].find((el) => el.checkVisibility());
    target?.focus();
  };

  const go = (to: string) => {
    dialog.current?.close();
    navigate(to, { viewTransition: true });
  };

  const external = (href: string) => {
    dialog.current?.close();
    openTab(href);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      return; // Clipboard refused (permissions or insecure context): show nothing rather than a false "copied".
    }
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // The panel fills the dialog box, so a click whose target is the dialog itself landed on the backdrop.
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-label="Command palette"
      className="mx-auto mt-[14vh] w-[min(36rem,calc(100vw-2rem))] border border-rule bg-card p-0 text-ink shadow-[0_24px_60px_-20px_rgba(26,23,20,0.35)] backdrop:bg-ink/30"
    >
      <Command loop label="Command palette">
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder="Search pages, projects, actions"
          className="w-full border-b border-rule bg-transparent px-4 py-3.5 text-base text-ink outline-none placeholder:text-faint"
        />
        <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto py-2">
          <Command.Empty className="px-4 py-6 text-sm text-muted">No matches</Command.Empty>

          <Command.Group heading="Pages">
            {pages.map((p) => (
              <Command.Item key={p.to} value={`page ${p.label}`} onSelect={() => go(p.to)} className={itemClass}>
                {p.label}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Case studies">
            {flagshipProjects.map((p) => (
              <Command.Item key={p.slug} value={`case ${p.name}`} onSelect={() => go(`/work/${p.slug}`)} className={itemClass}>
                {p.name}
                <span className="font-mono text-xs text-faint">/work/{p.slug}</span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Projects">
            {secondaryProjects
              .filter((p) => p.href)
              .map((p) => (
                <Command.Item key={p.name} value={`project ${p.name}`} onSelect={() => external(p.href!)} className={itemClass}>
                  {p.name}
                  <span className="font-mono text-xs text-faint">GitHub ↗</span>
                </Command.Item>
              ))}
          </Command.Group>

          <Command.Group heading="Actions">
            <Command.Item
              value="action theme dark light ink paper mode"
              onSelect={() => {
                dialog.current?.close();
                setTheme(theme === "ink" ? "paper" : "ink");
              }}
              className={itemClass}
            >
              {theme === "ink" ? "Switch to paper mode" : "Switch to ink mode"}
            </Command.Item>
            <Command.Item value="action copy email" onSelect={copyEmail} className={itemClass}>
              {copied ? "Email copied" : "Copy email"}
            </Command.Item>
            <Command.Item value="action open résumé resume cv" onSelect={() => external(profile.links.resume)} className={itemClass}>
              Open résumé
            </Command.Item>
            <Command.Item value="action github" onSelect={() => external(profile.links.github)} className={itemClass}>
              GitHub
            </Command.Item>
            <Command.Item value="action linkedin" onSelect={() => external(profile.links.linkedin)} className={itemClass}>
              LinkedIn
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </dialog>
  );
}
