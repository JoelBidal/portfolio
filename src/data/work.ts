/**
 * Index content: designs (Joel's own visual work) and clients (what the
 * company does). Design media was copied from the Webflow site into
 * src/assets/designs/<slug>/; images are optimized at build time.
 * Client logos live in src/assets/clients.
 */
import type { ImageMetadata } from 'astro';
import { clientLogo, type ClientLogo } from './logos';

export interface DesignMedia {
  /** The image, or the poster (first frame) when this is a video. */
  src: ImageMetadata;
  alt: string;
  /** Optional variant name, e.g. "Light" / "Dark". Shown in the viewer. */
  label?: string;
  /** URL of the video file. Its poster is the image next to it with the same name. */
  video?: string;
  /** The card's lighter encode, <slug>-NN-small.mp4 (the viewer plays `video`). */
  videoSmall?: string;
}

export interface Design {
  kind: 'design';
  slug: string;
  title: string;
  year: number;
  /** One or more variants of the same design; they share a single card with an inner slider. */
  media: DesignMedia[];
}

export interface Client {
  kind: 'client';
  slug: string;
  name: string;
  /** Prepared by clientLogo(): one solid colour that follows the theme. */
  logo?: ClientLogo;
  /** What the company does, in one or two lines. */
  description: string;
  /** What Joel did for them. */
  services?: string[];
  /** Live site. Only for clients whose current site is still Joel's work. */
  url?: string;
}

export type WorkItem = Design | Client;

// Everything in src/assets/designs/<slug>/, in file name order (<slug>-01, -02…).
// A video <slug>-NN.mp4 takes the image <slug>-NN.jpg as its poster; the card plays
// <slug>-NN-small.mp4 when there is one (960px, ~1.6 Mbps), the viewer the full file.
const images = import.meta.glob<{ default: ImageMetadata }>('../assets/designs/*/*.{avif,webp,jpg,jpeg,png}', {
  eager: true,
});
const videos = import.meta.glob<string>('../assets/designs/*/*.{mp4,webm}', { eager: true, query: '?url', import: 'default' });
const stem = (path: string) => path.replace(/\.[^.]+$/, '');

function mediaOf(slug: string, title: string): DesignMedia[] {
  const inFolder = (path: string) => path.includes(`/designs/${slug}/`);
  const videoByStem = new Map(
    Object.entries(videos)
      .filter(([path]) => inFolder(path))
      .map(([path, url]) => [stem(path), url]),
  );
  const list = Object.entries(images)
    .filter(([path]) => inFolder(path))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, mod]) => ({
      src: mod.default,
      video: videoByStem.get(stem(path)),
      videoSmall: videoByStem.get(`${stem(path)}-small`),
    }));
  if (list.length === 0) throw new Error(`No media found for design "${slug}"`);
  return list.map((m, i) => ({
    ...m,
    alt: list.length > 1 ? `${title}, design (variant ${i + 1} of ${list.length})` : `${title}, design`,
  }));
}

// Newest first, in the order of the Webflow /explorations page. Pieces of the same
// project that read as separate work (an app, a poster series) get their own card.
const designMeta: Array<{ slug: string; title: string; year: number }> = [
  { slug: 'lino', title: 'Lino', year: 2026 },
  { slug: 'brightloop', title: 'Brightloop', year: 2026 },
  { slug: 'thermal', title: 'Thermal', year: 2026 },
  { slug: 'mora', title: 'Mora', year: 2026 },
  { slug: 'icons-hanami', title: 'Icons Hanami', year: 2026 },
  { slug: 'posters-mora', title: 'Posters Mora', year: 2026 },
  { slug: 'studioloom', title: 'StudioLoom', year: 2026 },
  { slug: 'hanami', title: 'Hanami', year: 2026 },
  { slug: 'poster-mora', title: 'Poster Mora', year: 2026 },
  { slug: 'thermal-studioloom', title: 'Thermal StudioLoom', year: 2026 },
  { slug: 'posters-the-photographers-gallery', title: 'Posters The Photographers’ Gallery', year: 2026 },
  { slug: 'poster-marathon', title: 'Poster Marathon', year: 2026 },
  { slug: 'flyer', title: 'Flyer', year: 2025 },
  { slug: 'quote', title: 'Quote', year: 2025 },
  { slug: 'poster-kendrick-lamar', title: 'Poster Kendrick Lamar', year: 2025 },
  { slug: 'studiovault', title: 'StudioVault', year: 2025 },
  { slug: 'studiovault-app', title: 'StudioVault App', year: 2025 },
  { slug: 'studiovault-posters', title: 'StudioVault Posters', year: 2025 },
  { slug: 'music-library-app', title: 'Music Library App', year: 2025 },
  // Recordings of two playground demos, Fuji and Code Bloom, in one slider (Dec 18, 2026).
  // Near the end of the grid on purpose (Joel), not with the other 2026 work.
  { slug: 'fuji-code-bloom', title: 'Fuji & Code Bloom', year: 2026 },
  { slug: 'evenfall', title: 'Evenfall', year: 2025 },
  { slug: 'evenfall-app', title: 'Evenfall App', year: 2025 },
  { slug: 'eventrack-card', title: 'Eventrack Card', year: 2025 },
];

const designs: Design[] = designMeta.map((d) => ({
  kind: 'design',
  ...d,
  media: mediaOf(d.slug, d.title),
}));

// Recent clients first, then older ones. Most engagements were building the company website;
// StudioLoom also included the design.
// Descriptions of AgentSync, Arthur, Digits, Elation, OpenZeppelin, Spekit, Federato and Onaroll are drafts to check.
// The third argument of clientLogo is an optical size correction (see logos.ts).
const WEBSITE = ['Website development'];
const clients: Client[] = [
  { slug: 'studioloom', name: 'StudioLoom', logo: clientLogo('studioloom.svg', 'studioloom'), description: 'Small team of architects, designers, and makers based in Argentina.', services: ['Website development & design'], url: 'https://www.studioloom.com.ar/' },
  { slug: 'federato', name: 'Federato', logo: clientLogo('federato.svg', 'federato', 0.88), description: 'AI-native underwriting platform for insurance carriers.', url: 'https://www.federato.ai/' },
  { slug: 'ledgebrook', name: 'Ledgebrook', logo: clientLogo('ledgebrook.svg', 'ledgebrook'), description: 'An AI-native specialty insurance platform built by insurance insiders.', url: 'https://www.ledgebrook.com/' },
  { slug: 'goose', name: 'Goose', logo: clientLogo('goose-pet.svg', 'goose', 0.86), description: 'Helps multi-service pet care businesses attract more customers, simplify operations, and unlock revenue potential.', url: 'https://www.goose.pet/' },
  { slug: 'work-bench', name: 'Work-Bench', logo: clientLogo('work-bench.svg', 'work-bench', 0.9), description: 'New York’s B2B software seed fund, backing the founders building the next generation of applied AI and infrastructure software.', url: 'https://www.work-bench.com/' },
  { slug: 'de-ice', name: 'De-Ice', logo: clientLogo('de-ice.svg', 'de-ice', 1.15), description: 'Novel technology that melts ice using electricity.', url: 'https://www.deice.com/' },
  { slug: 'openzeppelin', name: 'OpenZeppelin', logo: clientLogo('openzeppelin.svg', 'openzeppelin'), description: 'Security audits and open-source tools for smart contracts.', url: 'https://www.openzeppelin.com/' },
  { slug: 'agentsync', name: 'AgentSync', logo: clientLogo('agentsync.svg', 'agentsync'), description: 'Licensing and compliance infrastructure for insurance distribution.' },
  { slug: 'arthur', name: 'Arthur', logo: clientLogo('arthur.svg', 'arthur'), description: 'Monitoring and performance for machine learning models.' },
  { slug: 'digits', name: 'Digits', logo: clientLogo('digits.svg', 'digits'), description: 'AI-powered accounting for startups and small businesses.' },
  { slug: 'elation-health', name: 'Elation Health', logo: clientLogo('elation-health.svg', 'elation-health', 0.92), description: 'Clinical-first EHR and billing for primary care.' },
  { slug: 'patented', name: 'Patented.ai', logo: clientLogo('patented.svg', 'patented', 1.12), description: 'Powered by Reasoner, the reasoning engine for applications that demand the highest precision and accuracy.' },
  { slug: 'lucra', name: 'Lucra', logo: clientLogo('lucrasports.svg', 'lucra', 0.82), description: 'A competitive loyalty platform that allows brands to easily integrate real-money skill games, tournaments, and peer-to-peer challenges into their apps.' },
  { slug: 'onaroll', name: 'Onaroll', logo: clientLogo('onaroll.svg', 'onaroll'), description: 'Rewards and engagement for hourly restaurant teams.' },
  { slug: 'spekit', name: 'Spekit', logo: clientLogo('spekit.svg', 'spekit'), description: 'Just-in-time enablement for revenue teams.' },
  { slug: 'momentum', name: 'Momentum', logo: clientLogo('momentum.svg', 'momentum'), description: 'AI agents work alongside your GTM team to close deals and expand business.' },
  { slug: 'nazca', name: 'Nazca', logo: clientLogo('nazca.svg', 'nazca'), description: 'Revolutionary empowerment for founders and Latin Americans.' },
  { slug: '535-west', name: '535 West', logo: clientLogo('535west.svg', '535-west', 1.08), description: 'A global private markets firm investing in the growth-stage leaders of frontier AI, defense, energy, robotics and more.' },
].map((c) => ({ kind: 'client' as const, services: WEBSITE, ...c }));

/**
 * Spread both kinds evenly over the grid, whatever their counts:
 * each item gets a position in [0, 1) and the two lists are merged by it.
 */
export const work: WorkItem[] = [
  ...designs.map((item, i) => ({ item, at: i / designs.length })),
  ...clients.map((item, i) => ({ item, at: (i + 0.5) / clients.length })),
]
  .sort((a, b) => a.at - b.at)
  .map(({ item }) => item);

export const designList = designs;
export const clientList = clients;
