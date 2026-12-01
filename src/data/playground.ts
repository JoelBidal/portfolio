/**
 * Playground: sideprojects, grouped under /playground/<slug>. Featured ones are
 * rebuilt in Astro for launch; archived ones are mirrored first and rebuilt one by
 * one. Their old Webflow URLs redirect here (see `redirects` in astro.config.mjs).
 */

export interface Experiment {
  title: string;
  slug: string;
  status: 'featured' | 'archived' | 'external';
  /** Short loop for the card. Empty = placeholder. */
  video?: string;
  href: string;
}

// Slugs follow the titles; the old Webflow paths are in astro.config.mjs.
const featured: Array<[title: string, slug: string]> = [
  ['Flip Animation', 'flip-animation'],
  ['Cursor Coordinates', 'cursor-coordinates'],
  ['Frames Archive', 'frames-archive'],
  ['Stamp Card', 'stamp-card'],
  ['The Carpentry Slide', 'the-carpentry-slide'],
];
const archived: Array<[title: string, slug: string]> = [
  ['Transaction Detail', 'transaction-detail'],
  ['Perspective Cards', 'perspective-cards'],
  ['Scramble Animation', 'scramble-animation'],
  ['Text Reveal', 'text-reveal'],
  ['Scanner Text', 'scanner-text'],
  ['Webflow Apps', 'webflow-apps'],
  ['Shoot By Me', 'shoot-by-me'],
  ['Rio', 'rio'],
  ['Stack Videos', 'stack-videos'],
];

export const experiments: Experiment[] = [
  ...featured.map(([title, slug]) => ({ title, slug, status: 'featured' as const, href: `/playground/${slug}` })),
  ...archived.map(([title, slug]) => ({ title, slug, status: 'archived' as const, href: `/playground/${slug}` })),
  // Lives on Netlify; /bluehue redirects there.
  { title: 'Bluehue', slug: 'bluehue', status: 'external', href: '/bluehue' },
];
