/**
 * Playground: sideprojects. Featured ones are rebuilt in Astro for launch;
 * archived ones are mirrored at their current URLs and rebuilt one by one.
 */

export interface Experiment {
  title: string;
  slug: string;
  status: 'featured' | 'archived' | 'external';
  /** Short loop for the card. Empty = placeholder. */
  video?: string;
  href: string;
}

const featured = ['Flip Animation', 'Cursor Coordinates', 'Frames Archive', 'Stamp Card', 'The Carpentry Slide'];
const archived = [
  'Transaction Detail',
  'Perspective Cards',
  'Scramble Animation',
  'Text Reveal',
  'Scanner Text',
  'Webflow Apps',
  'Shoot By Me',
  'Rio',
  'Stack Videos',
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// TODO: confirm each slug against the current Webflow URLs before launch.
export const experiments: Experiment[] = [
  ...featured.map((title) => ({ title, slug: slugify(title), status: 'featured' as const, href: `/${slugify(title)}` })),
  ...archived.map((title) => ({ title, slug: slugify(title), status: 'archived' as const, href: `/${slugify(title)}` })),
  { title: 'Bluehue', slug: 'bluehue', status: 'external', href: '/bluehue' },
];
