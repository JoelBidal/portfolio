import type { APIRoute } from 'astro';
import { KV_REST_API_URL, KV_REST_API_TOKEN } from 'astro:env/server';
import { bookmarks, bookmarkId } from '../../data/bookmarks';

/**
 * Likes for /bookmarks, kept in Upstash Redis (Vercel → Storage) through its REST API.
 *
 * GET  → { counts: { [bookmarkId]: number } }
 * POST { id, liked } → { id, count, liked }
 *
 * One like per bookmark per visitor: a like stores a key made from a hash of the
 * visitor's IP and the bookmark (never the IP itself), which expires after 30 days.
 * A like from someone who already liked it, or an unlike from someone who didn't,
 * changes nothing. Without the env vars (local dev without .env) it answers 503 and
 * the page hides the hearts.
 */
export const prerender = false;

const COUNTS = 'bookmarks:likes';
const SEEN = 'bookmarks:liked:';
const SEEN_TTL = 60 * 60 * 24 * 30;
const ids = new Set(bookmarks.map(bookmarkId));

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** One Redis command over Upstash's REST API. */
async function redis<T = unknown>(...command: Array<string | number>): Promise<T> {
  const res = await fetch(KV_REST_API_URL!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  return ((await res.json()) as { result: T }).result;
}

const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

export const GET: APIRoute = async () => {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) return json(503, { error: 'unavailable' });
  try {
    // HGETALL answers a flat list: field, value, field, value…
    const flat = await redis<string[]>('HGETALL', COUNTS);
    const counts: Record<string, number> = {};
    for (let i = 0; i < flat.length; i += 2) if (ids.has(flat[i])) counts[flat[i]] = Number(flat[i + 1]) || 0;
    return json(200, { counts });
  } catch {
    return json(502, { error: 'store' });
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) return json(503, { error: 'unavailable' });
  let body: { id?: unknown; liked?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'invalid_body' });
  }
  const id = typeof body.id === 'string' ? body.id : '';
  if (!ids.has(id) || typeof body.liked !== 'boolean') return json(400, { error: 'invalid' });

  // The visitor, as a hash: salted with the store's token, so it can't be reversed.
  let ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  if (!ip) {
    try {
      ip = clientAddress;
    } catch {
      // Not every runtime knows the address.
    }
  }
  const seen = SEEN + (await sha256(`${KV_REST_API_TOKEN}:${ip ?? 'unknown'}:${id}`));

  try {
    if (body.liked) {
      const fresh = await redis<string | null>('SET', seen, '1', 'NX', 'EX', SEEN_TTL);
      const count = fresh ? await redis<number>('HINCRBY', COUNTS, id, 1) : Number(await redis<string | null>('HGET', COUNTS, id)) || 0;
      return json(200, { id, count, liked: true });
    }
    const removed = await redis<number>('DEL', seen);
    let count = removed ? await redis<number>('HINCRBY', COUNTS, id, -1) : Number(await redis<string | null>('HGET', COUNTS, id)) || 0;
    // Back at zero: drop the entry rather than keep a 0 (or a negative after a reset).
    if (count <= 0) {
      await redis('HDEL', COUNTS, id);
      count = 0;
    }
    return json(200, { id, count, liked: false });
  } catch {
    return json(502, { error: 'store' });
  }
};
