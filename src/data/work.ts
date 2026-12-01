/**
 * Index content: explorations (own visual designs) and clients (what the
 * company does). Exploration images were copied from the Webflow site into
 * src/assets/explorations/<slug>/ and are optimized at build time.
 * Clients are still placeholders.
 */
import type { ImageMetadata } from 'astro';

export interface ExplorationImage {
  src: ImageMetadata;
  alt: string;
  /** Optional variant name, e.g. "Light" / "Dark". Shown in the viewer. */
  label?: string;
}

export interface Exploration {
  kind: 'exploration';
  slug: string;
  title: string;
  year: number;
  /** One or more variants of the same design; they share a single card with an inner slider. */
  images: ExplorationImage[];
}

export interface Client {
  kind: 'client';
  slug: string;
  name: string;
  /** Monochrome-friendly logo (SVG preferred), tinted with the theme ink. Empty = name as text. */
  logo?: string;
  industry: string;
  /** What the company does, in one or two lines. */
  description: string;
  /** What Joel did for them. */
  services?: string[];
  /** e.g. "2024" or "2021–2023". */
  years: string;
  /** Live site. Optional: older clients may not have one anymore. */
  url?: string;
}

export type WorkItem = Exploration | Client;

// Every image in src/assets/explorations/<slug>/, in file name order (<slug>-01, -02…).
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/explorations/*/*.{avif,webp,jpg,jpeg,png}', {
  eager: true,
});
function imagesOf(slug: string, title: string): ExplorationImage[] {
  const list = Object.entries(files)
    .filter(([path]) => path.includes(`/explorations/${slug}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, mod]) => mod.default);
  if (list.length === 0) throw new Error(`No images found for exploration "${slug}"`);
  return list.map((src, i) => ({
    src,
    alt: list.length > 1 ? `${title}, design exploration (variant ${i + 1} of ${list.length})` : `${title}, design exploration`,
  }));
}

// Newest first, in the order of the Webflow /explorations page. Pieces of the same
// project that read as separate work (an app, a poster series) get their own card.
const explorationMeta: Array<{ slug: string; title: string; year: number }> = [
  { slug: 'mora', title: 'Mora', year: 2026 },
  { slug: 'brightloop', title: 'Brightloop', year: 2026 },
  { slug: 'lino', title: 'Lino', year: 2026 },
  { slug: 'posters-the-photographers-gallery', title: 'Posters The Photographers’ Gallery', year: 2026 },
  { slug: 'poster-marathon', title: 'Poster Marathon', year: 2026 },
  { slug: 'flyer', title: 'Flyer', year: 2025 },
  { slug: 'quote', title: 'Quote', year: 2025 },
  { slug: 'poster-kendrick-lamar', title: 'Poster Kendrick Lamar', year: 2025 },
  { slug: 'studiovault', title: 'StudioVault', year: 2025 },
  { slug: 'studiovault-app', title: 'StudioVault App', year: 2025 },
  { slug: 'studiovault-posters', title: 'StudioVault Posters', year: 2025 },
  { slug: 'music-library-app', title: 'Music Library App', year: 2025 },
  { slug: 'evenfall', title: 'Evenfall', year: 2025 },
  { slug: 'evenfall-app', title: 'Evenfall App', year: 2025 },
  { slug: 'eventrack-card', title: 'Eventrack Card', year: 2025 },
  { slug: 'eventrack-table', title: 'Eventrack Table', year: 2025 },
  { slug: 'eventrack-grid', title: 'Eventrack Grid', year: 2025 },
];

const explorations: Exploration[] = explorationMeta.map((e) => ({
  kind: 'exploration',
  ...e,
  images: imagesOf(e.slug, e.title),
}));

const placeholderClients: Array<Pick<Client, 'industry' | 'years' | 'services'> & { url?: string }> = [
  { industry: 'Fintech', years: '2025', services: ['Website', 'Design system'], url: 'https://example.com' },
  { industry: 'Hospitality', years: '2024', services: ['Website'], url: 'https://example.com' },
  { industry: 'E-commerce', years: '2023–2024', services: ['Product design'] },
  { industry: 'Architecture', years: '2022', services: ['Website', 'Branding'], url: 'https://example.com' },
  { industry: 'Healthcare', years: '2021', services: ['Web app'] },
  { industry: 'Education', years: '2019–2020', services: ['Website'] },
];

const clients: Client[] = placeholderClients.map((c, i) => {
  const letter = String.fromCharCode(65 + i);
  return {
    kind: 'client',
    slug: `client-${letter.toLowerCase()}`,
    name: `[Client ${letter}]`,
    description: '[What the company does, in one or two lines.]',
    ...c,
  };
});

/** Interleave so both kinds share the grid with the same weight. */
export const work: WorkItem[] = (() => {
  const out: WorkItem[] = [];
  let e = 0;
  let c = 0;
  const pattern = ['e', 'c', 'e', 'e'];
  while (e < explorations.length || c < clients.length) {
    for (const p of pattern) {
      if (p === 'e' && e < explorations.length) out.push(explorations[e++]);
      if (p === 'c' && c < clients.length) out.push(clients[c++]);
    }
  }
  return out;
})();

export const explorationList = explorations;
export const clientList = clients;
