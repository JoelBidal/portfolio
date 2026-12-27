/**
 * Tweets for /bookmarks, fetched at build time from X's public syndication endpoint
 * (the one its embed widget uses; no API key) and drawn with the site's own design.
 * Visitors never load anything from X: text, author and dates are baked into the
 * page, photos are downloaded and optimized by astro:assets (pbs.twimg.com is
 * allowed in astro.config.mjs), and videos and GIFs are downloaded before dev/build
 * by scripts/tweet-media.mjs into src/assets/tweet-media/ (X's video CDN refuses
 * to play on other sites). A video that isn't there links to the tweet instead.
 *
 * If a tweet can't be fetched (deleted, private, X down), getTweet() returns null and
 * the page shows a plain link to it instead; the build carries on with a warning.
 *
 * Since mid-December 2026 the syndication endpoint answers servers with 403
 * "Forbidden." (every tweet on the Dec 27 build). FxTwitter's public API
 * (api.fxtwitter.com, no key, the same data) stands in when it does: fromFx() turns
 * its post into the syndication shape, so the rest of this file reads both.
 */

export interface TweetMedia {
  type: 'photo' | 'video' | 'gif';
  /** The photo, or the video's poster frame. */
  src: string;
  width: number;
  height: number;
  /** Our copy of a video or GIF (src/assets/tweet-media/); missing if it couldn't be had. */
  video?: string;
}

/** A run of text, a link when `href` is set (URLs, @mentions, #hashtags). */
export interface TweetPart {
  text: string;
  href?: string;
}

export interface Tweet {
  id: string;
  url: string;
  name: string;
  handle: string;
  avatar: string;
  date: Date;
  parts: TweetPart[];
  /** A long post: X only shares its first ~275 characters, so the text ends early. */
  truncated: boolean;
  media: TweetMedia[];
  quoted?: Tweet;
}

// Our copies of the tweets' videos and GIFs (scripts/tweet-media.mjs).
const copies = import.meta.glob<string>('../assets/tweet-media/*.mp4', { eager: true, query: '?url', import: 'default' });

/** The numeric id in an x.com / twitter.com status link. */
export const tweetId = (url: string) => url.match(/\/status(?:es)?\/(\d+)/)?.[1];

// The widget signs each request with a token derived from the id.
const token = (id: string) => ((Number(id) / 1e15) * Math.PI).toString(6 ** 2).replace(/(0+|\.)/g, '');

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/* eslint-disable @typescript-eslint/no-explicit-any -- the endpoint is untyped. */
function parts(raw: any): TweetPart[] {
  // Indices count code points, so slice an array of them, not the string.
  const chars = Array.from(raw.text as string);
  const e = raw.entities ?? {};
  const [start, rangeEnd] = raw.display_text_range ?? [0, chars.length];
  // X miscounts some emoji (flags) in display_text_range, so the range can run past
  // the start of the media link ("Vintage Tokyo 🇯🇵 h"): the text ends where it begins.
  const end = Math.min(rangeEnd, ...(e.media ?? []).map((m: any) => m.indices[0]).filter((i: number) => i >= start));
  const links: Array<{ from: number; to: number; text: string; href?: string }> = [
    ...(e.urls ?? []).map((u: any) => ({ from: u.indices[0], to: u.indices[1], text: u.display_url, href: u.expanded_url })),
    ...(e.user_mentions ?? []).map((m: any) => ({ from: m.indices[0], to: m.indices[1], text: `@${m.screen_name}`, href: `https://x.com/${m.screen_name}` })),
    ...(e.hashtags ?? []).map((h: any) => ({ from: h.indices[0], to: h.indices[1], text: `#${h.text}`, href: `https://x.com/hashtag/${h.text}` })),
    ...(e.symbols ?? []).map((s: any) => ({ from: s.indices[0], to: s.indices[1], text: `$${s.text}`, href: `https://x.com/search?q=%24${s.text}` })),
    // The trailing t.co link of attached media: dropped, the media shows itself.
    ...(e.media ?? []).map((m: any) => ({ from: m.indices[0], to: m.indices[1], text: '' })),
  ]
    .filter((l) => l.from >= start && l.to <= end)
    .sort((a, b) => a.from - b.from);

  const out: TweetPart[] = [];
  let at = start;
  for (const l of links) {
    if (l.from > at) out.push({ text: decode(chars.slice(at, l.from).join('')) });
    if (l.text) out.push({ text: l.text, href: l.href });
    at = Math.max(at, l.to);
  }
  if (at < end) out.push({ text: decode(chars.slice(at, end).join('')) });
  // Trim the whitespace a dropped media link leaves at the end.
  const lastPart = out.at(-1);
  if (lastPart && !lastPart.href) lastPart.text = lastPart.text.trimEnd();
  return out.filter((p) => p.text);
}

function media(raw: any): TweetMedia[] {
  return (raw.mediaDetails ?? []).map((m: any, i: number) => {
    const base = { width: m.original_info?.width ?? 1200, height: m.original_info?.height ?? 675 };
    if (m.type === 'photo') return { type: 'photo', src: `${m.media_url_https}?name=medium`, ...base };
    // Downloaded by scripts/tweet-media.mjs under this name.
    const video = copies[`../assets/tweet-media/${raw.id_str}-${i}.mp4`];
    return { type: m.type === 'animated_gif' ? 'gif' : 'video', src: m.media_url_https, video, ...base };
  });
}

function normalize(raw: any, quoted = true): Tweet | null {
  if (!raw || raw.__typename === 'TweetTombstone' || !raw.user) return null;
  const handle = raw.user.screen_name as string;
  return {
    id: raw.id_str,
    url: `https://x.com/${handle}/status/${raw.id_str}`,
    name: raw.user.name,
    handle,
    // _normal is 48px; _bigger is 73px, enough for a 32px avatar on a 2x screen.
    avatar: String(raw.user.profile_image_url_https).replace('_normal', '_bigger'),
    date: new Date(raw.created_at),
    parts: parts(raw),
    // A long post comes cut at ~275 characters. Some short posts also carry a
    // note_tweet (formatted ones, it seems) and arrive whole: no "Read more" for them.
    truncated: Boolean(raw.note_tweet) && (raw.display_text_range?.[1] ?? 0) - (raw.display_text_range?.[0] ?? 0) > 200,
    media: media(raw),
    quoted: quoted && raw.quoted_tweet ? (normalize(raw.quoted_tweet, false) ?? undefined) : undefined,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* eslint-disable @typescript-eslint/no-explicit-any -- FxTwitter is untyped too. */
/** A post from FxTwitter's API (`status` in /2/status/<id>), in the syndication shape. */
export function fromFx(p: any): any {
  if (!p || p.type !== 'status' || !p.author) return null;
  const text: string = p.raw_text?.text ?? p.text ?? '';
  // FxTwitter counts UTF-16 units; syndication (and parts()) count code points.
  const cp = (i: number) => Array.from(text.slice(0, i)).length;
  const facets: any[] = p.raw_text?.facets ?? [];
  const of = (type: string) => facets.filter((f) => f.type === type && Array.isArray(f.indices));
  const at = (f: any) => [cp(f.indices[0]), cp(f.indices[1])];
  const range = p.raw_text?.display_text_range;
  return {
    __typename: 'Tweet',
    id_str: String(p.id),
    text,
    display_text_range: Array.isArray(range) ? range.map(cp) : [0, Array.from(text).length],
    created_at: p.created_at,
    user: { screen_name: p.author.screen_name, name: p.author.name, profile_image_url_https: p.author.avatar_url ?? '' },
    entities: {
      urls: of('url').map((f) => ({ indices: at(f), display_url: f.display ?? f.replacement ?? f.original, expanded_url: f.replacement ?? f.original })),
      user_mentions: of('mention').map((f) => ({ indices: at(f), screen_name: String(f.original).replace(/^@/, '') })),
      hashtags: of('hashtag').map((f) => ({ indices: at(f), text: String(f.original).replace(/^#/, '') })),
      media: of('media').map((f) => ({ indices: at(f) })),
    },
    mediaDetails: (p.media?.all ?? []).map((m: any) => {
      const original_info = { width: m.width, height: m.height };
      if (m.type === 'photo') return { type: 'photo', media_url_https: String(m.url).split('?')[0], original_info };
      const mp4 = (m.formats ?? []).filter((f: any) => f.container === 'mp4' && f.url);
      const variants = (mp4.length ? mp4 : [{ url: m.url, bitrate: 0 }]).map((f: any) => ({ content_type: 'video/mp4', bitrate: f.bitrate ?? 0, url: f.url }));
      return { type: m.type === 'gif' ? 'animated_gif' : 'video', media_url_https: m.thumbnail_url, original_info, video_info: { variants } };
    }),
    quoted_tweet: p.quote?.type === 'status' ? (fromFx(p.quote) ?? undefined) : undefined,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const cache = new Map<string, Promise<Tweet | null>>();

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// X's endpoint now and then answers a live tweet with an error or an empty body
// (the rehamfio post came back blank on the Dec 17, 2026 build and showed as a bare
// link): try again a couple of times before giving up on it.
async function fetchTweet(id: string): Promise<Tweet | null> {
  let reason = '';
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await wait(1000 * attempt);
    try {
      const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${token(id)}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const tweet = normalize(await r.json());
      if (tweet) return tweet;
      reason = 'no tweet in the response';
    } catch (err) {
      reason = (err as Error).message;
    }
    // X refused it: the same post through FxTwitter.
    try {
      const r = await fetch(`https://api.fxtwitter.com/2/status/${id}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const tweet = normalize(fromFx((await r.json())?.status));
      if (tweet) return tweet;
      reason += '; FxTwitter: no tweet in the response';
    } catch (err) {
      reason += `; FxTwitter: ${(err as Error).message}`;
    }
  }
  console.warn(`[bookmarks] Couldn't fetch tweet ${id} (${reason}); showing a link instead.`);
  return null;
}

/** The tweet behind an x.com / twitter.com link, or null if it can't be had. */
export function getTweet(url: string): Promise<Tweet | null> {
  const id = tweetId(url);
  if (!id) {
    console.warn(`[bookmarks] Not a tweet link: ${url}`);
    return Promise.resolve(null);
  }
  if (!cache.has(id)) cache.set(id, fetchTweet(id));
  return cache.get(id)!;
}
