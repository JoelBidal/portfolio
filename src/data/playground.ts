/**
 * Playground: sideprojects, newest first. Listed in About's "Playground" section, one
 * column per year (Joel, Dec 2, 2026: no page of their own, no nav item; /playground
 * redirects to /about#playground). Within a year this order holds: Rio, Frames
 * Archive and Shoot By Me come first in theirs. Each project lives at
 * /playground/<slug>; old Webflow URLs redirect there (see astro.config.mjs).
 *
 * Years come from the creation date of each Webflow page (its page id is a MongoDB
 * ObjectId, whose first 8 hex digits are a Unix timestamp), checked against the
 * upload dates of its images. The order within a year follows those dates too.
 * Deadwax and Bluehue live elsewhere; their years are Joel's.
 */

export interface Experiment {
  title: string;
  slug: string;
  year: number;
  href: string;
  /** Lives elsewhere (opens in a new tab). */
  external?: boolean;
}

const list: Array<Omit<Experiment, 'href'> & { href?: string }> = [
  { title: 'Deadwax', slug: 'deadwax', year: 2026, href: 'https://deadwax-app.vercel.app/', external: true },
  { title: 'Fuji', slug: 'fuji', year: 2026 },
  { title: 'Code Bloom', slug: 'code-bloom', year: 2026 },
  { title: 'Cursor Coordinates', slug: 'cursor-coordinates', year: 2026 },
  { title: 'Flip Animation', slug: 'flip-animation', year: 2026 },
  { title: 'Stamp Card', slug: 'stamp-card', year: 2026 },
  // First within their year (Joel, Dec 1, 2026).
  { title: 'Rio', slug: 'rio', year: 2024 },
  // 2025 by Joel (Dec 2, 2026), over the Webflow page date.
  { title: 'Frames Archive', slug: 'frames-archive', year: 2025 },
  { title: 'Shoot By Me', slug: 'shoot-by-me', year: 2023 },
  { title: 'Transaction Detail', slug: 'transaction-detail', year: 2025 },
  { title: 'Bluehue', slug: 'bluehue', year: 2025, href: '/bluehue', external: true },
  { title: 'Perspective Cards', slug: 'perspective-cards', year: 2024 },
  { title: 'Scramble Animation', slug: 'scramble-animation', year: 2024 },
  { title: 'Text Reveal', slug: 'text-reveal', year: 2024 },
  { title: 'Scanner Text', slug: 'scanner-text', year: 2024 },
  { title: 'Stack Videos', slug: 'stack-videos', year: 2023 },
  { title: 'Webflow Apps', slug: 'webflow-apps', year: 2023 },
  { title: 'The Carpentry Slide', slug: 'the-carpentry-slide', year: 2023 },
];

export const experiments: Experiment[] = list.map((x) => ({ ...x, href: x.href ?? `/playground/${x.slug}` }));

/** The newest year in the list: its projects get a "New" tag. */
export const newestYear = Math.max(...experiments.map((x) => x.year));
