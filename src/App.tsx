import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Work from "./pages/Work";
import CaseStudy from "./pages/CaseStudy";
import ExperiencePage from "./pages/ExperiencePage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import { PaletteContext } from "./components/usePalette";

// Loaded on first open only, so cmdk never weighs on the first page load.
const CommandPalette = lazy(() => import("./components/CommandPalette"));

/** Multi-page site: every navigation must land at the top, not mid-page. */
function ScrollToTop() {
  const { pathname } = useLocation();
  // Block body on purpose: a concise arrow would return the call's value as React's cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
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
    <BrowserRouter>
      <PaletteContext.Provider value={palette}>
        <ScrollToTop />
        <Nav />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        {loaded && (
          <Suspense fallback={null}>
            <CommandPalette />
          </Suspense>
        )}
      </PaletteContext.Provider>
    </BrowserRouter>
  );
}
