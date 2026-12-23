import { useEffect, useRef } from "react";

/**
 * Topographic contour lines behind the hero. A copper light sits over the terrain and, for a mouse,
 * follows the pointer. Position lives in CSS variables, so moving the light never re-renders React.
 */
export default function HeroTerrain() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${Math.round(e.clientX - box.left)}px`);
        el.style.setProperty("--my", `${Math.round(e.clientY - box.top)}px`);
      });
    };
    host.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={ref} data-terrain aria-hidden="true" className="terrain">
      <div className="terrain-wash" />
      <div className="terrain-lines" />
      <div className="terrain-glow" />
    </div>
  );
}
