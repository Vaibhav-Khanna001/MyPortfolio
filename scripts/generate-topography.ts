/**
 * Writes public/topography.svg: contour lines over seeded value noise, used as a mask for the hero background.
 * Run: node --experimental-strip-types scripts/generate-topography.ts  (deterministic; output is committed)
 */
import { writeFileSync } from "node:fs";
import { contours } from "d3-contour";

const W = 1600, H = 900, STEP = 8, PAD = 6; // grid extends past the viewBox so ring edges fall outside it
const nx = Math.ceil(W / STEP) + PAD * 2, ny = Math.ceil(H / STEP) + PAD * 2;

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261223);
const LATTICE = 64;
const lattice = Array.from({ length: LATTICE * LATTICE }, rand);
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0);
  const at = (i: number, j: number) => lattice[((j % LATTICE + LATTICE) % LATTICE) * LATTICE + ((i % LATTICE + LATTICE) % LATTICE)];
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
  const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
  return top * (1 - fy) + bottom * fy;
}
const field = (x: number, y: number) => noise(x / 34, y / 34) * 0.62 + noise(x / 15, y / 15) * 0.28 + noise(x / 7, y / 7) * 0.1;

const values = new Array<number>(nx * ny);
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) values[j * nx + i] = field(i, j);

/** Ramer–Douglas–Peucker: drops points that sit within `eps` px of the line, which cuts the file several-fold. */
function simplify(pts: number[][], eps: number): number[][] {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1;
  let max = 0, idx = 0;
  for (let k = 1; k < pts.length - 1; k++) {
    const d = Math.abs((bx - ax) * (ay - pts[k][1]) - (ax - pts[k][0]) * (by - ay)) / len;
    if (d > max) { max = d; idx = k; }
  }
  if (max <= eps) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplify(pts.slice(idx), eps)];
}

const thresholds = Array.from({ length: 16 }, (_, k) => 0.3 + k * 0.026);
let d = "";
for (const level of contours().size([nx, ny]).thresholds(thresholds)(values)) {
  for (const polygon of level.coordinates) {
    for (const ring of polygon) {
      const scaled = ring.map(([x, y]) => [(x - PAD) * STEP, (y - PAD) * STEP]);
      // A closed ring starts and ends on the same point, which RDP can't measure against: simplify two halves.
      const mid = Math.floor(scaled.length / 2);
      const pts = [...simplify(scaled.slice(0, mid + 1), 0.9).slice(0, -1), ...simplify(scaled.slice(mid), 0.9)];
      if (pts.length < 4) continue;
      d += "M" + pts.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L") + "Z";
    }
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="none" stroke="#000" stroke-width="1.1" stroke-linejoin="round"/></svg>\n`;
writeFileSync(new URL("../public/topography.svg", import.meta.url), svg);
console.log(`topography.svg: ${(svg.length / 1024).toFixed(1)} KB`);
