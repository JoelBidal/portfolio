/**
 * Index content: explorations (own visual designs, shown as loose images)
 * and client work (external links). Placeholders until the real assets
 * are exported from Webflow.
 */

export interface Exploration {
  kind: 'exploration';
  slug: string;
  title: string;
  year: number;
  /** Path under /public or an imported asset. Empty = placeholder tile. */
  image?: string;
}

export interface Client {
  kind: 'client';
  slug: string;
  title: string;
  year: number;
  type: string;
  url: string;
  /** Screenshot of the live site. Empty = placeholder. */
  image?: string;
}

export type WorkItem = Exploration | Client;

const explorations: Exploration[] = Array.from({ length: 9 }, (_, i) => ({
  kind: 'exploration',
  slug: `exploration-${String(i + 1).padStart(2, '0')}`,
  title: `Exploration ${String(i + 1).padStart(2, '0')}`,
  year: 2026 - (i % 3),
}));

const clients: Client[] = ['A', 'B', 'C', 'D'].map((letter, i) => ({
  kind: 'client',
  slug: `client-${letter.toLowerCase()}`,
  title: `[Client ${letter}]`,
  year: 2025 - (i % 2),
  type: 'Website',
  url: 'https://example.com',
}));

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
