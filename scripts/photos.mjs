// Prepares the photography: full-size camera files live in originals/photography/
// <digital|analog>/ (gitignored, too heavy for git); this writes a 2400px JPEG of each
// into src/assets/photography/<format>/ (astro:assets turns those into WebP at the
// sizes the page needs) and reads the EXIF into src/data/photo-meta.json.
//
// Videos (.mp4 / .mov) go through scripts/encode-video.swift (macOS): H.264, no audio,
// <name>.mp4 at 1600px (shown when zoomed), <name>-small.mp4 at 480px (the field, where
// a frame is ~120px wide), and <name>.jpg, the first frame, as the poster. They play
// muted in a loop on the page.
//
// Runs before dev and build (predev / prebuild). Only new or changed files are
// processed; without originals (Vercel) it does nothing. Removing an original removes
// its copy too.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const SRC = 'originals/photography';
const OUT = 'src/assets/photography';
const META = 'src/data/photo-meta.json';
const FORMATS = ['digital', 'analog'];
const LONG_SIDE = 2400;
const EXT = /\.(jpe?g|png|tiff?|webp|heic|mp4|mov|m4v)$/i;
const VIDEO = /\.(mp4|mov|m4v)$/i;

if (!existsSync(SRC)) process.exit(0);

const meta = existsSync(META) ? JSON.parse(readFileSync(META, 'utf8')) : {};
let sharp;
let done = 0;
const seen = new Set();

for (const format of FORMATS) {
  const dir = join(SRC, format);
  if (!existsSync(dir)) continue;
  mkdirSync(join(OUT, format), { recursive: true });
  for (const file of readdirSync(dir).filter((f) => EXT.test(f)).sort()) {
    const name = basename(file, extname(file));
    const key = `${format}/${name}`;
    const src = join(dir, file);
    const out = join(OUT, format, `${name}.jpg`);
    seen.add(key);
    const small = join(OUT, format, `${name}-small.mp4`);
    const fresh = existsSync(out) && meta[key] && statSync(out).mtimeMs >= statSync(src).mtimeMs;
    if (fresh && (!VIDEO.test(file) || existsSync(small))) continue;
    if (VIDEO.test(file)) {
      const video = join(OUT, format, `${name}.mp4`);
      const poster = join(OUT, format, `${name}-small.jpg`);
      for (const [to, still, side, rate] of [
        [video, out, '1600', '4500000'],
        [small, poster, '480', '800000'],
      ]) {
        const run = spawnSync('swift', ['scripts/encode-video.swift', src, to, still, side, rate], { stdio: 'inherit' });
        if (run.status !== 0) throw new Error(`photos: could not encode ${src}`);
      }
      rmSync(poster); // one poster is enough
      meta[key] = { video: true, seconds: duration(video) };
      done++;
      continue;
    }
    sharp ??= (await import('sharp')).default;
    const image = sharp(src, { failOn: 'none' });
    const info = await image.metadata();
    await image
      .rotate() // apply the EXIF orientation
      .resize(LONG_SIDE, LONG_SIDE, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(out); // no metadata is copied (no GPS in the repo)
    meta[key] = info.exif ? readExif(info.exif) : {};
    done++;
  }
}

// Originals that were removed take their copy with them.
for (const format of FORMATS) {
  const dir = join(OUT, format);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)) {
    const key = `${format}/${basename(file, extname(file)).replace(/-small$/, '')}`;
    if (!seen.has(key)) (rmSync(join(dir, file)), delete meta[key], done++);
  }
}
for (const key of Object.keys(meta)) if (!seen.has(key)) delete meta[key];

if (done) {
  const sorted = Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(META, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`photos: ${done} updated`);
}

/** An MP4's length in seconds, from its movie header ("mvhd" box). */
function duration(file) {
  const buf = readFileSync(file);
  const at = buf.indexOf('mvhd');
  if (at < 0) return undefined;
  const v1 = buf[at + 4] === 1;
  const scale = buf.readUInt32BE(at + (v1 ? 24 : 16));
  const length = v1 ? Number(buf.readBigUInt64BE(at + 28)) : buf.readUInt32BE(at + 20);
  return scale ? Math.round((length / scale) * 10) / 10 : undefined;
}

/** The few EXIF fields the page shows, from sharp's raw EXIF block. */
function readExif(buf) {
  // The block starts with "Exif\0\0", then a TIFF header.
  const t = buf.subarray(buf.indexOf('Exif') === 0 ? 6 : 0);
  const le = t.toString('ascii', 0, 2) === 'II';
  const u16 = (o) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o));
  const u32 = (o) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o));
  const tags = {};
  const ifd = (offset) => {
    if (!offset || offset + 2 > t.length) return;
    const n = u16(offset);
    for (let i = 0; i < n; i++) {
      const e = offset + 2 + i * 12;
      if (e + 12 > t.length) break;
      const tag = u16(e);
      const type = u16(e + 2);
      const count = u32(e + 4);
      const size = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8][type] * count;
      const at = size > 4 ? u32(e + 8) : e + 8;
      if (at + size > t.length) continue;
      if (type === 2) tags[tag] = t.toString('ascii', at, at + count).replace(/\0.*$/s, '').trim();
      else if (type === 3) tags[tag] = u16(at);
      else if (type === 4) tags[tag] = u32(at);
      else if (type === 5) tags[tag] = u32(at) / u32(at + 4);
      if (tag === 0x8769) ifd(u32(e + 8)); // Exif sub-IFD
    }
  };
  ifd(u32(4));

  const make = (tags[0x010f] ?? '').replace(/\s*(corporation|corp\.?|co\.,? ltd\.?|imaging)\s*/gi, ' ').trim();
  const model = tags[0x0110] ?? '';
  const brand = make && !model.toLowerCase().startsWith(make.toLowerCase().split(' ')[0])
    ? make.charAt(0) + make.slice(1).toLowerCase() + ' '
    : '';
  const date = (tags[0x9003] ?? tags[0x0132] ?? '').replace(/^(\d{4}):(\d{2}):(\d{2}).*/, '$1-$2-$3');
  const lens = tags[0xa434];
  const focal = tags[0x920a];
  const f = tags[0x829d];
  const exposure = tags[0x829a];
  const iso = tags[0x8827];
  return {
    camera: (brand + model).trim() || undefined,
    // Manual lenses report placeholders ("50.0 mm", f/1): keep the focal length only.
    lens: lens && !/^\d+(\.\d+)? ?mm$/.test(lens) ? lens : undefined,
    focal: focal ? Math.round(focal) : undefined,
    aperture: f && f > 1 ? Math.round(f * 10) / 10 : undefined,
    shutter: exposure ? (exposure >= 1 ? `${exposure}s` : `1/${Math.round(1 / exposure)}`) : undefined,
    iso: iso || undefined,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
  };
}
