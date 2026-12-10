/**
 * The maple for the Daylight easter egg (src/components/Daylight.astro), drawn here in
 * the browser the first time the lights go on, so pages don't carry ~50 KB of leaves
 * that most visits never see. Seeded: the same tree every time (Joel picked the maple
 * over a palm, bamboo and a birch, Dec 10, 2026).
 *
 * A few branches, each a curved stem cut in three parts, each part nested in the
 * previous one so it sways from where they join: the tips move most. Thin, wavy twigs
 * carry pairs of five-lobed leaves on long stalks.
 *
 * Kept light for the GPU (Dec 10, 2026: with the first version, layers doubled and
 * cards dropped out while scrolling):
 * - each part's drawing is an SVG only as large as what it holds; the elements that
 *   move are empty points, which cost nothing to keep on the GPU;
 * - the blur is an SVG filter, so it is painted once into the layer, which then only
 *   moves (a CSS filter is redone on every frame).
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];
type Curve = [Pt, Pt, Pt];
const bez = ([p0, p1, p2]: Curve, t: number): Pt => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
];
const tangent = ([p0, p1, p2]: Curve, t: number) =>
  Math.atan2(2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]));
const f = (n: number) => n.toFixed(1);
/** A stretch of a quadratic bézier, as a path (de Casteljau). */
function subPath(c: Curve, a: number, b: number) {
  const [p0, p1, p2] = c;
  const lerp = (u: Pt, v: Pt, t: number): Pt => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  const s = bez(c, a);
  const e = bez(c, b);
  const m = lerp(lerp(p0, p1, a), lerp(p1, p2, a), (b - a) / (1 - a || 1));
  return `M${f(s[0])} ${f(s[1])}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`;
}
/** A curve from `start`, `reach` long at `angle`, bowed sideways by `bow`. */
function curveFrom(start: Pt, angle: number, reach: number, bow: number): Curve {
  const end: Pt = [start[0] + Math.cos(angle) * reach, start[1] + Math.sin(angle) * reach];
  const mid: Pt = [(start[0] + end[0]) / 2 - Math.sin(angle) * bow, (start[1] + end[1]) / 2 + Math.cos(angle) * bow];
  return [start, mid, end];
}
/** Leans an angle towards straight down (leaves hang). */
const droop = (angle: number, amount: number) => {
  let d = Math.PI / 2 - angle;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return angle + d * amount;
};

/** A maple leaf's outline: five pointed lobes, the longest in the middle, teeth on each,
    as [angle from the leaf's axis, radius] around its centre. */
const MAPLE: Array<[number, number]> = (() => {
  const lobes: Array<[number, number]> = [
    [-2.05, 0.5],
    [-1.08, 0.86],
    [0, 1],
    [1.08, 0.86],
    [2.05, 0.5],
  ];
  const out: Array<[number, number]> = [[-2.8, 0.18]];
  lobes.forEach(([a, r], i) => {
    // Sinus before the lobe (rounded, not too deep), a tooth on each flank, the tip.
    const prev = i ? lobes[i - 1][0] : -2.8;
    const sinus = i ? 0.5 : 0.24;
    out.push([(prev + a) / 2 - 0.06, sinus], [(prev + a) / 2 + 0.06, sinus]);
    out.push([a - 0.34, r * 0.74], [a - 0.22, r * 0.7], [a - 0.08, r * 0.92]);
    out.push([a, r]);
    out.push([a + 0.08, r * 0.92], [a + 0.22, r * 0.7], [a + 0.34, r * 0.74]);
  });
  out.push([(2.05 + 2.8) / 2, 0.24], [2.8, 0.18]);
  return out;
})();
/** A maple leaf of radius `size` centred at (x, y), its main lobe at `angle`. `squash`
    narrows it across, as a leaf turned a little away from the sun. */
function mapleLeaf(x: number, y: number, angle: number, size: number, squash = 1, wobble = () => 0) {
  const pts = MAPLE.map(([a, r]) => {
    const rr = size * r * (1 + wobble() * 0.12);
    const u = Math.cos(a) * rr;
    const v = Math.sin(a) * rr * squash;
    return `${f(x + u * Math.cos(angle) - v * Math.sin(angle))} ${f(y + u * Math.sin(angle) + v * Math.cos(angle))}`;
  });
  return `M${pts.join('L')}Z`;
}

// Where each part of a branch ends, along its stem.
const CUTS = [0, 0.36, 0.7, 1];
const partAt = (t: number) => Math.min(2, Math.max(0, CUTS.findIndex((c, i) => t >= c && t < (CUTS[i + 1] ?? 2))));

interface Part {
  stems: string[];
  leaves: string[];
}
interface Branch {
  /** Where its 600×600 drawing box sits (vw / vh) and its size (vw). Far ones are softer. */
  left: number;
  top: number;
  size: number;
  far: boolean;
  stem: Curve;
  parts: Part[];
}

function maple(seed: number, left: number, top: number, size: number, far: boolean, stem: Curve, len: number): Branch {
  const r = rng(seed);
  const parts: Part[] = CUTS.slice(0, -1).map((a, k) => ({ stems: [subPath(stem, a, CUTS[k + 1])], leaves: [] }));
  const wobble = () => r() - 0.5;
  /** A leaf on its stalk, from a point on a twig. */
  const leafAt = (part: Part, from: Pt, angle: number, l: number) => {
    const stalk = l * (0.9 + r() * 0.5);
    const a = droop(angle, 0.25);
    const end: Pt = [from[0] + Math.cos(a) * stalk, from[1] + Math.sin(a) * stalk];
    part.stems.push(`M${f(from[0])} ${f(from[1])}L${f(end[0])} ${f(end[1])}`);
    const centre: Pt = [end[0] + Math.cos(a) * l * 0.55, end[1] + Math.sin(a) * l * 0.55];
    part.leaves.push(mapleLeaf(centre[0], centre[1], a + (r() - 0.5) * 0.5, l, 0.7 + r() * 0.3, wobble));
  };
  /** Pairs of leaves along a twig (maples are opposite), and three at its end. */
  const twig = (c: Curve, part: Part, from: number, step: number, scale: number) => {
    for (let t = from; t < 0.92; t += step * (0.8 + r() * 0.4)) {
      const p = bez(c, t);
      const dir = tangent(c, t);
      for (const side of [-1, 1]) if (r() > 0.32) leafAt(part, p, dir + side * (0.9 + r() * 0.4), len * scale * (0.8 + r() * 0.35));
    }
    const tip = bez(c, 1);
    const dir = tangent(c, 1);
    for (const k of [-1, 0, 1]) leafAt(part, tip, dir + k * 0.7, len * scale * (0.85 + r() * 0.3));
  };
  // Side twigs, wavy, each with its own leaves, spaced so light gets between them.
  for (let t = 0.14; t < 0.88; t += 0.22 + r() * 0.1) {
    const part = parts[partAt(t)];
    const dir = tangent(stem, t);
    const side = r() < 0.5 ? -1 : 1;
    const c = curveFrom(bez(stem, t), dir + side * (0.5 + r() * 0.45), 90 + r() * 110, side * (r() - 0.2) * 40);
    part.stems.push(subPath(c, 0, 1));
    twig(c, part, 0.45, 0.5, 0.85);
  }
  parts.forEach((part, k) => twig([bez(stem, CUTS[k]), bez(stem, (CUTS[k] + CUTS[k + 1]) / 2), bez(stem, CUTS[k + 1])], part, 0.3, 0.5, 1));
  return { left, top, size, far, stem, parts };
}

// Five branches, each with room around it: light between them.
const branches = (): Branch[] => [
  maple(7, 50, -30, 56, true, [[600, 60], [400, 120], [90, 360]], 48),
  maple(31, 20, -38, 42, true, [[600, 40], [440, 70], [160, 260]], 44),
  maple(53, 36, 50, 42, true, [[600, 90], [420, 160], [120, 300]], 44),
  maple(61, 78, -8, 30, false, [[600, 330], [470, 220], [250, 100]], 50),
  maple(19, 62, 22, 46, false, [[600, 170], [400, 220], [80, 360]], 52),
];

// Leaves that come off now and then: where they start (vw / vh) and how long a cycle
// takes (they fall during the first two thirds, then wait).
const falling = [
  { left: 70, top: 8, dur: 17, delay: -3 },
  { left: 82, top: 30, dur: 23, delay: -12 },
  { left: 58, top: -4, dur: 29, delay: -20 },
  { left: 90, top: 52, dur: 37, delay: -7 },
];

// Shadow softness in screen px: near branches, far ones, falling leaves.
const BLUR = { near: 1.6, far: 4, fall: 2.5 };

const SVG = 'http://www.w3.org/2000/svg';
let filterId = 0;
/** Bounds of every coordinate pair in some paths. */
function bounds(paths: string[]) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const d of paths) {
    const n = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    for (let i = 0; i + 1 < n.length; i += 2) {
      x0 = Math.min(x0, n[i]);
      x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]);
      y1 = Math.max(y1, n[i + 1]);
    }
  }
  return { x0, y0, x1, y1 };
}
/**
 * An SVG holding just these paths, placed (in vw) relative to a point `origin` of a
 * drawing whose unit is `unit` vw, softened by `blur` screen px.
 */
function drawing(stems: string, leaves: string, origin: Pt, unit: number, blur: number, stroke: number) {
  const pxPerUnit = (unit / 100) * innerWidth;
  const sd = blur / pxPerUnit; // the blur, in drawing units
  const pad = sd * 3 + stroke;
  const b = bounds([stems, leaves]);
  const [x, y, w, h] = [b.x0 - pad, b.y0 - pad, b.x1 - b.x0 + pad * 2, b.y1 - b.y0 + pad * 2];
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `${f(x)} ${f(y)} ${f(w)} ${f(h)}`);
  svg.style.cssText = `left: ${((x - origin[0]) * unit).toFixed(3)}vw; top: ${((y - origin[1]) * unit).toFixed(3)}vw; width: ${(w * unit).toFixed(3)}vw; height: ${(h * unit).toFixed(3)}vw`;
  const id = `daylight-blur-${filterId++}`;
  svg.innerHTML =
    `<filter id="${id}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" filterUnits="userSpaceOnUse">` +
    `<feGaussianBlur stdDeviation="${sd.toFixed(2)}"/></filter>` +
    `<g filter="url(#${id})">${stems ? `<path class="stem" d="${stems}" stroke-width="${stroke}"/>` : ''}<path d="${leaves}"/></g>`;
  return svg;
}

/** Adds the branches and the falling leaves to the shadow group. */
export function plant(into: HTMLElement) {
  for (const [i, s] of branches().entries()) {
    const unit = s.size / 600; // vw per drawing unit
    const base = s.stem[0];
    // The branch: an empty point at its base, which sways.
    const branch = document.createElement('div');
    branch.className = s.far ? 'spray far' : 'spray';
    branch.style.cssText = `left: calc(${s.left}vw + ${(base[0] * unit).toFixed(3)}vw); top: calc(${s.top}vh + ${(base[1] * unit).toFixed(3)}vw); --i: ${i}`;
    // Each part: an empty point where it joins the previous one, nested, so the tips
    // carry every sway before them.
    let parent = branch;
    let at: Pt = base;
    s.parts.forEach((part, k) => {
      const origin = bez(s.stem, CUTS[k]);
      const el = document.createElement('div');
      el.className = 'part';
      el.style.cssText = `left: ${((origin[0] - at[0]) * unit).toFixed(3)}vw; top: ${((origin[1] - at[1]) * unit).toFixed(3)}vw; --k: ${k}`;
      el.append(drawing(part.stems.join(''), part.leaves.join(''), origin, unit, s.far ? BLUR.far : BLUR.near, 4 - k * 1.2));
      parent.append(el);
      parent = el;
      at = origin;
    });
    into.append(branch);
  }
  for (const l of falling) {
    const el = document.createElement('div');
    el.className = 'fall';
    el.style.cssText = `left: ${l.left}vw; top: ${l.top}vh; animation-duration: ${l.dur}s; --d: ${l.delay}s`;
    // A leaf 3.6vw across, centred on the element's point.
    el.append(drawing('', mapleLeaf(300, 300, -Math.PI / 2, 276), [300, 300], 3.6 / 600, BLUR.fall, 0));
    into.append(el);
  }
}
