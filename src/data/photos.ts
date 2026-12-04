/**
 * Photography: no categories, only the format (digital or analog).
 *
 * Add photos by dropping the camera files into originals/photography/<digital|analog>/
 * (gitignored) and running `node scripts/photos.mjs` (it also runs before dev and
 * build): it writes a 2400px copy into src/assets/photography/<format>/ and the EXIF
 * (camera, lens, settings, date) into photo-meta.json. Every file there shows up here,
 * in a random (but stable) order; astro:assets serves them as WebP.
 *
 * Videos sit next to their poster: <name>.mp4 (1600px, shown zoomed), <name>-small.mp4
 * (480px, the field) and <name>.jpg (the first frame). They play muted, in a loop,
 * without controls.
 */
import type { ImageMetadata } from 'astro';
import exif from './photo-meta.json';

export type Format = 'digital' | 'analog';

export interface Photo {
  /** "<format>/<file name>", also the key in photo-meta.json and `details`. */
  id: string;
  format: Format;
  /** The photo, or the video's poster. */
  image: ImageMetadata;
  /** URL of the clip, for a video (1600px), and of its small version (480px). */
  video?: string;
  videoSmall?: string;
  /** Length of the clip in seconds. */
  seconds?: number;
  camera?: string;
  /** Lens for digital, film stock for analog. */
  medium?: string;
  /** e.g. "35mm f/1.4 1/250 ISO 800" (digital only). */
  settings?: string;
  /** ISO date (yyyy-mm-dd), from the EXIF. */
  date?: string;
}

interface Exif {
  video?: boolean;
  seconds?: number;
  camera?: string;
  lens?: string;
  focal?: number;
  aperture?: number;
  shutter?: string;
  iso?: number;
  date?: string;
}

/** What the EXIF can't tell (film stock, a camera without EXIF), by id. No places (Joel). */
const details: Record<string, Partial<Pick<Photo, 'camera' | 'medium' | 'date'>>> = {
  // 'analog/roll-01-12': { camera: 'Olympus OM-1', medium: 'Portra 400' },
};

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photography/{digital,analog}/*.jpg', {
  eager: true,
});

const clips = import.meta.glob<string>('../assets/photography/{digital,analog}/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});

const shuffled: Photo[] = Object.entries(files)
  .map(([path, mod]) => {
    const [, format, name] = path.match(/photography\/(digital|analog)\/(.+)\.jpg$/)!;
    const id = `${format}/${name}`;
    const e: Exif = (exif as Record<string, Exif>)[id] ?? {};
    const settings = [e.focal && `${e.focal}mm`, e.aperture && `f/${e.aperture}`, e.shutter, e.iso && `ISO ${e.iso}`]
      .filter(Boolean)
      .join(' ');
    return {
      id,
      format: format as Format,
      image: mod.default,
      video: clips[path.replace(/\.jpg$/, '.mp4')],
      videoSmall: clips[path.replace(/\.jpg$/, '-small.mp4')],
      seconds: e.seconds,
      camera: e.camera,
      medium: e.lens,
      settings: format === 'digital' ? settings || undefined : undefined,
      date: e.date,
      ...details[id],
    };
  })
  // In random order (Joel, Dec 3, 2026), but a stable one: each photo sorts by a hash of
  // its id, so the order only changes where a new photo slots in.
  .sort((a, b) => hash(a.id) - hash(b.id));

/**
 * Videos never sit together (Joel): they are dealt evenly through the shuffled photos,
 * one every n / videos places. Frames close in this order are close in the field
 * (scatter.ts fills it row by row), so spread here means apart there.
 */
function spread(list: Photo[]) {
  const videos = list.filter((p) => p.video);
  const stills = list.filter((p) => !p.video);
  if (!videos.length || !stills.length) return list;
  const step = list.length / videos.length;
  const out = [...stills];
  // From the last slot back, so earlier insertions don't shift the later ones.
  for (let k = videos.length - 1; k >= 0; k--) out.splice(Math.floor(step * k + step / 2), 0, videos[k]);
  return out;
}

/**
 * Photos that shouldn't open the field (Joel): taken out of the random order and put
 * back further down, each at its own share of the way (so a pair doesn't meet again).
 */
const later = ['digital/DSCF9078', 'digital/DSCF9069', 'digital/DSCF8446'];

function holdBack(list: Photo[]) {
  const held = later.map((id) => list.find((p) => p.id === id)).filter((p): p is Photo => !!p);
  const rest = list.filter((p) => !held.includes(p));
  held.forEach((p, k) => rest.splice(Math.floor(rest.length * (0.4 + 0.25 * k)), 0, p));
  return rest;
}

export const photos = spread(holdBack(shuffled));

/** FNV-1a: a cheap, stable number per string. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
