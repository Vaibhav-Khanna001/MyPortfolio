import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { profile } from "../content/profile";
import { usePalette } from "./usePalette";
import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "./theme";

const links = [
  { to: "/work", label: "Work" },
  { to: "/experience", label: "Experience" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  // The menu belongs to the page it was opened on, so navigating closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const palette = usePalette();
  const theme = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-no-print
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled ? "border-b border-rule bg-paper/90 backdrop-blur-sm" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4" aria-label="Main">
        <Link viewTransition to="/" className="font-display text-lg tracking-tight text-ink">
          Vaibhav Khanna
        </Link>

        <div className="hidden items-center gap-8 md:ml-auto md:flex">
          {links.map((l) => (
            <NavLink viewTransition
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive ? "text-copper" : "text-muted hover:text-ink"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => palette.setOpen(true)}
            aria-label="Open command palette"
            data-palette-return
            className="flex items-center gap-1.5 border border-rule px-2 py-1 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink"
          >
            <kbd className="font-mono">⌘K</kbd>
          </button>
          <a
            href={profile.links.resume}
            className="border border-ink px-3 py-1.5 text-sm text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            Résumé
          </a>
        </div>

        <button
          type="button"
          aria-label="Ink mode"
          aria-pressed={theme === "ink"}
          onClick={() => setTheme(theme === "ink" ? "paper" : "ink")}
          className="ml-auto mr-4 grid size-8 place-items-center border border-rule text-muted transition-colors hover:border-ink hover:text-ink md:order-last md:ml-6 md:mr-0"
        >
          {theme === "ink" ? <Sun className="size-3.5" aria-hidden /> : <Moon className="size-3.5" aria-hidden />}
        </button>

        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          className="font-mono text-xs tracking-wide text-muted uppercase md:hidden"
          aria-expanded={open}
          data-palette-return
          aria-controls="mobile-nav"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div id="mobile-nav" className="border-t border-rule bg-paper px-6 py-5 md:hidden">
          <ul className="flex flex-col gap-4">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink viewTransition to={l.to} className="text-base text-ink">
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  setOpenOn(null);
                  palette.setOpen(true);
                }}
                className="text-base text-ink"
              >
                Search
              </button>
            </li>
            <li>
              <a href={profile.links.resume} className="text-base text-copper">
                Résumé
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
