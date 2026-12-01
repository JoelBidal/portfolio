/**
 * Index content: explorations (own visual designs) and clients (what the
 * company does). Exploration images were copied from the Webflow site into
 * src/assets/explorations/<slug>/ and are optimized at build time.
 * Client logos live in src/assets/clients.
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
  /** e.g. "2024" or "2021–2023". Not shown on the card. */
  years?: string;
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
];

const explorations: Exploration[] = explorationMeta.map((e) => ({
  kind: 'exploration',
  ...e,
  images: imagesOf(e.slug, e.title),
}));

// Logos in src/assets/clients, served as URLs for the CSS mask (tinted with --ink).
const logos = import.meta.glob<string>('../assets/clients/*.{svg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const logo = (file: string) => {
  const url = logos[`../assets/clients/${file}`];
  if (!url) throw new Error(`Missing client logo "${file}"`);
  return url;
};

// Recent Webflow work first (links and services from the Webflow /works page), then older clients.
// Text in [brackets] is a placeholder for Joel to fill in; descriptions of older clients are drafts to check.
const TBD = '[What the company does, in one or two lines.]';
const clients: Client[] = [
  { slug: 'federato', name: 'Federato', logo: logo('federato.svg'), industry: 'Insurtech', description: 'AI-native underwriting platform for insurance carriers.', services: ['Webflow Development'], url: 'https://www.federato.ai/' },
  { slug: 'ledgebrook', name: 'Ledgebrook', logo: logo('ledgebrook.svg'), industry: 'Insurance', description: TBD, services: ['Webflow Development'], url: 'https://www.ledgebrook.com/' },
  { slug: 'patented', name: 'Patented.ai', logo: logo('patented.svg'), industry: '[Industry]', description: TBD, services: ['Webflow Development'], url: 'https://www.patented.ai/' },
  { slug: 'goose', name: 'Goose', logo: logo('goose-pet.svg'), industry: '[Industry]', description: TBD, services: ['Webflow Development'], url: 'https://www.goose.pet/' },
  { slug: 'work-bench', name: 'Work-Bench', logo: logo('work-bench.svg'), industry: 'Venture capital', description: 'Enterprise software venture fund based in New York.', services: ['Webflow Development'], url: 'https://www.work-bench.com/' },
  { slug: 'de-ice', name: 'De-Ice', logo: logo('de-ice.svg'), industry: '[Industry]', description: TBD, services: ['Webflow Development'], url: 'https://www.deice.com/' },
  { slug: 'onaroll', name: 'Onaroll', logo: logo('onaroll.svg'), industry: 'Hospitality', description: 'Rewards and engagement for hourly restaurant teams.', services: ['Webflow Development'], url: 'https://www.onaroll.co/' },
  { slug: 'agentsync', name: 'AgentSync', logo: logo('agentsync.svg'), industry: 'Insurtech', description: 'Licensing and compliance infrastructure for insurance distribution.' },
  { slug: 'arthur', name: 'Arthur', logo: logo('arthur.svg'), industry: 'AI', description: 'Monitoring and performance for machine learning models.' },
  { slug: 'digits', name: 'Digits', logo: logo('digits.svg'), industry: 'Fintech', description: 'AI-powered accounting for startups and small businesses.' },
  { slug: 'elation-health', name: 'Elation Health', logo: logo('elation-health.png'), industry: 'Healthtech', description: 'Clinical-first EHR and billing for primary care.' },
  { slug: 'lucra', name: 'Lucra', logo: logo('lucrasports.svg'), industry: 'Sports & gaming', description: TBD },
  { slug: 'openzeppelin', name: 'OpenZeppelin', logo: logo('openzeppelin.svg'), industry: 'Web3 security', description: 'Security audits and open-source tools for smart contracts.' },
  { slug: 'spekit', name: 'Spekit', logo: logo('spekit.svg'), industry: 'Sales enablement', description: 'Just-in-time enablement for revenue teams.' },
  { slug: 'momentum', name: 'Momentum', logo: logo('momentum.svg'), industry: '[Industry]', description: TBD },
  { slug: 'nazca', name: 'Nazca', logo: logo('nazca.svg'), industry: '[Industry]', description: TBD },
  { slug: '535-west', name: '535 West', logo: logo('535west.svg'), industry: '[Industry]', description: TBD },
].map((c) => ({ kind: 'client' as const, ...c }));

/**
 * Spread both kinds evenly over the grid, whatever their counts:
 * each item gets a position in [0, 1) and the two lists are merged by it.
 */
export const work: WorkItem[] = [
  ...explorations.map((item, i) => ({ item, at: i / explorations.length })),
  ...clients.map((item, i) => ({ item, at: (i + 0.5) / clients.length })),
]
  .sort((a, b) => a.at - b.at)
  .map(({ item }) => item);

export const explorationList = explorations;
export const clientList = clients;
