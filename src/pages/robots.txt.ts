import type { APIRoute } from 'astro';
import { indexable } from '../data/indexing';

/** robots.txt: everything but the API, and where the sitemap is. Static. A preview
    (develop) disallows everything. */
export const GET: APIRoute = ({ site }) =>
  new Response(
    indexable
      ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
