/**
 * Playground: sideprojects, newest first. The page groups them by year and keeps
 * this order inside each year (Rio, Frames Archive and Shoot By Me first in
 * theirs). Each has a recording in src/assets/playground/previews/<slug>.mp4 + .jpg
 * for the page's monitor. Each project lives at /playground/<slug>; old Webflow URLs
 * redirect there (see `redirects` in astro.config.mjs).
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
  { title: 'Cursor Coordinates', slug: 'cursor-coordinates', year: 2026 },
  { title: 'Flip Animation', slug: 'flip-animation', year: 2026 },
  { title: 'Stamp Card', slug: 'stamp-card', year: 2026 },
  // The page groups by year; these photo projects come first in theirs (Joel, Dec 1, 2026).
  { title: 'Rio', slug: 'rio', year: 2024 },
  { title: 'Frames Archive', slug: 'frames-archive', year: 2024 },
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
