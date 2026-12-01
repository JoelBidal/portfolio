/**
 * Client logos, prepared at build time.
 *
 * SVGs are inlined so they keep their brand colours. Only the solid parts that
 * would vanish on one of the themes (black, near-black, white) are switched to
 * `currentColor`, which follows `--ink`. Logos that are a single solid colour
 * are switched entirely. Classes and ids are prefixed per logo, because inlined
 * <style> blocks and gradient ids are global to the page.
 */
import type { ImageMetadata } from 'astro';

const svgs = import.meta.glob<string>('../assets/clients/*.svg', { eager: true, query: '?raw', import: 'default' });
const pngs = import.meta.glob<{ default: ImageMetadata }>('../assets/clients/*.png', { eager: true });

/** `scale` is a per-logo optical correction (heavy wordmarks < 1, thin ones > 1). */
export type ClientLogo =
  | { kind: 'svg'; markup: string; ratio: number; scale: number }
  /** Raster logos can't be recoloured: shown as a mask tinted with --ink. */
  | { kind: 'mask'; src: string; ratio: number; scale: number };

/** 'all' = single solid colour, follows the theme. A list = only those colours follow it. */
export type Ink = 'all' | string[];

const NAMED: Record<string, string> = { white: '#ffffff', black: '#000000' };
const normalize = (c: string) => {
  const v = c.trim().toLowerCase();
  if (NAMED[v]) return NAMED[v];
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${[...v.slice(1)].map((x) => x + x).join('')}`;
  return v;
};

function prepareSvg(raw: string, prefix: string, ink: Ink): { markup: string; ratio: number } {
  let svg = raw
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
    .trim();

  // Ratio from the viewBox (or width/height when there is none).
  const root = svg.match(/<svg\b[^>]*>/)![0];
  const viewBox = root.match(/viewBox="([^"]+)"/)?.[1];
  const [w, h] = viewBox
    ? viewBox.split(/[\s,]+/).slice(2).map(Number)
    : [Number(root.match(/\bwidth="([\d.]+)/)?.[1]), Number(root.match(/\bheight="([\d.]+)/)?.[1])];
  const cleanRoot = root
    .replace(/\s(width|height|x|y|id|data-name|style|xml:space|version|class)="[^"]*"/g, '')
    .replace(/<svg/, `<svg${viewBox ? '' : ` viewBox="0 0 ${w} ${h}"`} aria-hidden="true" focusable="false"`);
  svg = svg.replace(root, cleanRoot);

  // Prefix ids and their references.
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const safe = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    svg = svg
      .replace(new RegExp(`id="${safe}"`, 'g'), `id="${prefix}-${id}"`)
      .replace(new RegExp(`url\\(#${safe}\\)`, 'g'), `url(#${prefix}-${id})`)
      .replace(new RegExp(`href="#${safe}"`, 'g'), `href="#${prefix}-${id}"`);
  }
  // Prefix classes, in <style> blocks and in class attributes.
  svg = svg
    .replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, css: string) =>
      `<style>${css.replace(/\.([A-Za-z_][\w-]*)/g, `.${prefix}-$1`)}</style>`,
    )
    .replace(/\sclass="([^"]+)"/g, (_, list: string) => ` class="${list.split(/\s+/).map((c) => `${prefix}-${c}`).join(' ')}"`);

  // Recolour: attribute form (fill="…") and CSS form (fill: …).
  const targets = ink === 'all' ? null : new Set(ink.map(normalize));
  const swap = (value: string) => {
    const v = value.trim();
    if (v === 'none' || v.startsWith('url(') || v === 'currentColor') return v;
    return !targets || targets.has(normalize(v)) ? 'currentColor' : v;
  };
  svg = svg
    .replace(/\b(fill|stroke)="([^"]+)"/g, (_, prop: string, value: string) => `${prop}="${swap(value)}"`)
    .replace(/\b(fill|stroke)\s*:\s*([^;}"]+)/g, (_, prop: string, value: string) => `${prop}:${swap(value)}`);

  return { markup: svg, ratio: w / h };
}

export function clientLogo(file: string, slug: string, ink: Ink = 'all', scale = 1): ClientLogo {
  const path = `../assets/clients/${file}`;
  if (file.endsWith('.svg')) {
    const raw = svgs[path];
    if (!raw) throw new Error(`Missing client logo "${file}"`);
    return { kind: 'svg', ...prepareSvg(raw, `logo-${slug}`, ink), scale };
  }
  const png = pngs[path]?.default;
  if (!png) throw new Error(`Missing client logo "${file}"`);
  return { kind: 'mask', src: png.src, ratio: png.width / png.height, scale };
}

/**
 * Same optical size for every logo: wide wordmarks get more width, compact
 * marks more height, so the area stays about constant. Returns the logo width
 * as a percentage of the card width.
 */
export function logoWidth(ratio: number, area = 330, max = 48): number {
  return Math.min(max, Math.sqrt(area * ratio));
}
