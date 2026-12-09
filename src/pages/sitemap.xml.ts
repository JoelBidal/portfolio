import type { APIRoute } from 'astro';

/**
 * sitemap.xml: every real page (no 404, no API, no redirects), built from the page
 * files themselves, so a new page is listed without touching this. Static.
 */
const pages = Object.keys(import.meta.glob('./**/*.astro'))
  .filter((file) => !/\/(404|\[)/.test(file))
  // ./playground/rio/index.astro → /playground/rio (as its canonical), ./index.astro → /
  .map((file) => file.replace(/^\.\//, '/').replace(/\.astro$/, '').replace(/\/index$/, '') || '/')
  .sort();

export const GET: APIRoute = ({ site }) => {
  const urls = pages.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
