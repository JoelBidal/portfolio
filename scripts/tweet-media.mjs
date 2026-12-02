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

mkdirSync(OUT, { recursive: true });
let fetched = 0;
for (const id of ids) {
  try {
    const res = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${token(id)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    for (const [file, url] of videos(await res.json())) {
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
