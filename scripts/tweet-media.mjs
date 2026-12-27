// Downloads the videos and GIFs of the tweets bookmarked in src/data/bookmarks.ts
// into src/assets/tweet-media/ (gitignored), so they are served from our own domain
// like the tweets' photos. Runs before `dev` and `build` (predev / prebuild).
//
// Why: X's video CDN refuses (403) any browser request whose Referer is another
// site, so its videos can't play on this page straight from video.twimg.com.
//
// Files are named <tweet id>-<media index>.mp4; src/data/tweets.ts uses them when
// present. Existing files are kept; failures only warn (the card then links to X).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = 'src/assets/tweet-media';
// The best mp4 up to ~2.5 Mbps: sharp enough for a card, light to stream.
const MAX_BITRATE = 2_500_000;

const ids = [
  ...new Set([...readFileSync('src/data/bookmarks.ts', 'utf8').matchAll(/(?:x|twitter)\.com\/\w+\/status(?:es)?\/(\d+)/g)].map((m) => m[1])),
];
const token = (id) => ((Number(id) / 1e15) * Math.PI).toString(6 ** 2).replace(/(0+|\.)/g, '');

/** [file name, mp4 url] for each video or GIF of a tweet and the one it quotes. */
function videos(raw) {
  return [raw, raw?.quoted_tweet].filter(Boolean).flatMap((t) =>
    (t.mediaDetails ?? []).flatMap((m, i) => {
      const mp4 = (m.video_info?.variants ?? []).filter((v) => v.content_type === 'video/mp4').sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
      const url = (mp4.find((v) => (v.bitrate ?? 0) <= MAX_BITRATE) ?? mp4.at(-1))?.url;
      return url ? [[`${t.id_str}-${i}.mp4`, url]] : [];
    }),
  );
}

/**
 * The same for a post from FxTwitter's API (`status`), the stand-in when X's endpoint
 * refuses the build (403 since mid-December 2026). Index = place in `media.all`, the
 * order src/data/tweets.ts gives them too.
 */
function fxVideos(post) {
  return [post, post?.quote?.type === 'status' ? post.quote : null].filter(Boolean).flatMap((t) =>
    (t.media?.all ?? []).flatMap((m, i) => {
      if (m.type !== 'video' && m.type !== 'gif') return [];
      const mp4 = (m.formats ?? []).filter((f) => f.container === 'mp4' && f.url).sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
      const url = (mp4.find((f) => (f.bitrate ?? 0) <= MAX_BITRATE) ?? mp4.at(-1))?.url ?? m.url;
      return url ? [[`${t.id}-${i}.mp4`, url]] : [];
    }),
  );
}

/**
 * [file name, mp4 url] for a tweet: from X's endpoint, or from FxTwitter when X refuses;
 * tried again a little later when both fail (FxTwitter answers 404 now and then).
 */
async function list(id) {
  let reason = '';
  for (const ms of [0, 2000, 5000, 10000]) {
    await new Promise((done) => setTimeout(done, ms));
    const res = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${token(id)}`);
    if (res.ok) return videos(await res.json());
    const fx = await fetch(`https://api.fxtwitter.com/2/status/${id}`);
    if (fx.ok) return fxVideos((await fx.json())?.status);
    reason = `HTTP ${res.status}, FxTwitter HTTP ${fx.status}`;
  }
  throw new Error(reason);
}

mkdirSync(OUT, { recursive: true });
let fetched = 0;
for (const id of ids) {
  try {
    for (const [file, url] of await list(id)) {
      if (existsSync(`${OUT}/${file}`)) continue;
      const video = await fetch(url);
      if (!video.ok) throw new Error(`video HTTP ${video.status}`);
      writeFileSync(`${OUT}/${file}`, Buffer.from(await video.arrayBuffer()));
      fetched++;
    }
  } catch (err) {
    console.warn(`[tweet-media] ${id}: ${err.message} (the card will link to X instead)`);
  }
}
console.log(`[tweet-media] ${ids.length} tweets checked, ${fetched} new video(s) in ${OUT}/`);
