import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import {
  Outlet,
  RouterProvider,
  createBrowserRouter,
  useLocation,
  useMatches,
} from "react-router-dom";
import { profile } from "./content/profile";
import { flagshipProjects } from "./content/projects";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import RouteError from "./components/RouteError";
import { PaletteContext } from "./components/usePalette";

// Loaded on first open only, so cmdk never weighs on the first page load.
const CommandPalette = lazy(() => import("./components/CommandPalette"));

/** Multi-page site: every navigation must land at the top, not mid-page. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  // Block body on purpose: a concise arrow would return the call's value as React's cleanup.
  // A hash link (e.g. /experience#work-…) lands on its target instead of the top.
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const HOME_TITLE = "Vaibhav Khanna — Software Development Engineer";
const PAGE_NAMES: Record<string, string> = {
  work: "Work", experience: "Experience", about: "About", contact: "Contact", colophon: "Colophon",
};

/** Tab title for a path; unknown paths render Home, so they get Home's title. */
function titleFor(path: string): string {
  const [first, slug] = path.split("/").filter(Boolean);
  const name = slug ? flagshipProjects.find((p) => p.slug === slug)?.name : first && PAGE_NAMES[first];
  return name ? `${name} — ${profile.name}` : HOME_TITLE;
}

/** Per-route tab title and canonical URL; the catch-all renders Home, so it canonicalises to "/". */
function PageMeta() {
  const { pathname } = useLocation();
  const matches = useMatches();
  const unknown = matches.some((m) => m.params["*"] !== undefined);
  useEffect(() => {
    const path = unknown ? "/" : pathname.replace(/(.)\/+$/, "$1");
    document.title = titleFor(path);
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.append(link);
    }
    link.href = profile.site + path;
  }, [pathname, unknown]);
  return null;
}

/** Shell shared by every route: nav, palette, footer around the routed page. */
function Layout() {
  const [open, setOpenState] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const palette = useMemo(
    () => ({
      open,
      setOpen: (v: boolean) => {
        if (v) setLoaded(true);
        setOpenState(v);
      },
    }),
    [open],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLoaded(true);
        setOpenState((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <PaletteContext.Provider value={palette}>
      <ScrollToTop />
      <PageMeta />
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
      {loaded && (
        <Suspense fallback={null}>
          <CommandPalette />
        </Suspense>
      )}
    </PaletteContext.Provider>
  );
}

// Home ships in the entry chunk; every other page loads when first visited.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

// A data router, not <BrowserRouter>: only RouterProvider honours <Link viewTransition>.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        // Pathless: a failing page renders its error inside the nav and footer, not instead of them.
        errorElement: <RouteError />,
        children: [
          { path: "/", element: <Home /> },
          { path: "/work", lazy: page(() => import("./pages/Work")) },
          { path: "/work/:slug", lazy: page(() => import("./pages/CaseStudy")) },
          {
            path: "/experience",
            lazy: page(() => import("./pages/ExperiencePage")),
          },
          { path: "/about", lazy: page(() => import("./pages/About")) },
          { path: "/contact", lazy: page(() => import("./pages/Contact")) },
          { path: "/colophon", lazy: page(() => import("./pages/Colophon")) },
          { path: "*", element: <Home /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
