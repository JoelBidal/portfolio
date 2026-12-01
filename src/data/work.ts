/**
 * Index content: explorations (own visual designs, shown as loose images)
 * and clients (logo + what the company does). Placeholders until the real
 * assets are exported from Webflow.
 */

export interface ExplorationImage {
  /** Path under /public or an imported asset. Empty = placeholder tile. */
  src?: string;
  alt?: string;
  /** Optional variant name, e.g. "Light" / "Dark". */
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
  /** Monochrome-friendly logo (SVG preferred). It is tinted with the theme ink. Empty = name as text. */
  logo?: string;
  /** Industry, shown in the caption. */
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

// Placeholder variant counts, to exercise the inner slider.
const variantCounts = [1, 2, 1, 3, 1, 1, 2, 1, 1];

const explorations: Exploration[] = variantCounts.map((count, i) => ({
  kind: 'exploration',
  slug: `exploration-${String(i + 1).padStart(2, '0')}`,
  title: `Exploration ${String(i + 1).padStart(2, '0')}`,
  year: 2026 - (i % 3),
  images: Array.from({ length: count }, () => ({})),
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
