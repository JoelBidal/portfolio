/**
 * The favicon does the logo's float, only at a few moments (Joel, Dec 9, 2026): once
 * when a visit starts and each time the visitor comes back to the tab. A constant
 * animation would cost CPU for a 16px icon, Chrome stalls timers in background tabs
 * anyway, and Safari barely shows favicon changes.
 *
 * The eight dots are drawn on a canvas from the favicon's own paths (Path2D takes
 * SVG path data), drifting apart and settling back in ~1.6 s, then the static SVG
 * (public/favicon.svg) comes back. Colours follow the OS scheme, as the SVG does.
 * Nothing with reduced motion.
 */
import svg from '../../public/favicon.svg?raw';

const SIZE = 64; // canvas px: sharp at 16/32px on any screen
const VIEW = { x: -8, y: -8, size: 281 }; // the favicon's viewBox
const DURATION = 1600;
const AMP = 16; // drift in viewBox units (the logo is 265 wide): more than the nav's 10, the icon is tiny
// Each dot's centre (from its path's bounds), in the favicon's order.
const CENTRES = [
  [199.1, 66],
  [36.2, 131.7],
  [63.8, 199.7],
  [131.5, 228.4],
  [199.8, 200.6],
  [133.1, 36.1],
  [228.3, 133],
  [63.3, 65.2],
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 → 1 → 0: out in the first 40%, a breath, back by the end. */
const envelope = (p: number) => (p < 0.4 ? ease(p / 0.4) : p < 0.5 ? 1 : 1 - ease((p - 0.5) / 0.5));

let paths: Path2D[] | null = null;
let running = false;

function icon() {
  return document.querySelector<HTMLLinkElement>('link[rel="icon"]');
}

function play() {
  if (running || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const link = icon();
  const ctx = document.createElement('canvas').getContext('2d');
  if (!link || !ctx) return;
  paths ??= [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => new Path2D(m[1]));
  running = true;
  const canvas = ctx.canvas;
  canvas.width = canvas.height = SIZE;
  const colour = matchMedia('(prefers-color-scheme: dark)').matches ? '#EDEDEA' : '#111111';
  // Each dot's own path through the drift, like the nav's logo.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drift = CENTRES.map(() => ({ px: 0.9 + rnd() * 0.6, py: 0.9 + rnd() * 0.6, f1: rnd() * 6.28, f2: rnd() * 6.28 }));
  const original = { href: link.href, type: link.type };
  const start = performance.now();
  let frame = 0;

  const draw = (now: number) => {
    const p = Math.min(1, (now - start) / DURATION);
    // ~30 fps is plenty for a favicon (and half the work).
    if (frame++ % 2 === 0 || p === 1) {
      const e = envelope(p);
      const t = (now - start) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = colour;
      const k = SIZE / VIEW.size;
      paths!.forEach((path, i) => {
        const [cx, cy] = CENTRES[i];
        const d = drift[i];
        const dx = Math.sin((t * 6.28) / d.px + d.f1) * AMP * e;
        const dy = Math.cos((t * 6.28) / d.py + d.f2) * AMP * e;
        const s = 1 + Math.sin((t * 6.28) / d.px + d.f2) * 0.06 * e;
        // viewBox → canvas, then the dot moved and scaled around its own centre.
        ctx.setTransform(k, 0, 0, k, -VIEW.x * k, -VIEW.y * k);
        ctx.translate(cx + dx, cy + dy);
        ctx.scale(s, s);
        ctx.translate(-cx, -cy);
        ctx.fill(path);
      });
      const current = icon();
      if (current) {
        current.type = 'image/png';
        current.href = canvas.toDataURL('image/png');
      }
    }
    if (p < 1) return requestAnimationFrame(draw);
    // Back to the real one (sharp at every size, follows the OS scheme).
    const current = icon();
    if (current) {
      current.type = original.type;
      current.href = original.href;
    }
    running = false;
  };
  requestAnimationFrame(draw);
}

let hiddenAt = 0;

/** Call once per page load (Base.astro); it survives client-side navigations. */
export function animateFavicon() {
  // When a visit starts: once per session, a moment after the page shows.
  try {
    if (!sessionStorage.getItem('favicon-hello')) {
      sessionStorage.setItem('favicon-hello', '1');
      setTimeout(play, 1200);
    }
  } catch {
    /* storage blocked: skip the hello */
  }
  // Back to the tab after a while away.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = performance.now();
    else if (hiddenAt && performance.now() - hiddenAt > 3000) setTimeout(play, 250);
  });
}
