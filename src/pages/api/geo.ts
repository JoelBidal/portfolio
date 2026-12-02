import type { APIRoute } from 'astro';

// The visitor's own city and country, from the headers Vercel adds to every
// request (no third-party lookup, nothing stored). Stack Videos shows it as
// "Last visit from …". Empty outside Vercel (local dev).
export const prerender = false;

export const GET: APIRoute = ({ request }) => {
  const h = request.headers;
  const decode = (v: string | null) => {
    if (!v) return '';
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  const city = decode(h.get('x-vercel-ip-city'));
  const code = h.get('x-vercel-ip-country') ?? '';
  let country = code;
  try {
    country = (code && new Intl.DisplayNames(['en'], { type: 'region' }).of(code)) || code;
  } catch {
    // Unknown region code: keep it as is.
  }
  return new Response(JSON.stringify({ city, country }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
};
