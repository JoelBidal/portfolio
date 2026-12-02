/**
 * Bookmarks (/bookmarks): references, notes, tweets, images and videos that spark
 * something. Shown newest first, in this order: add new ones at the top.
 *
 * - tweet: just the link (x.com or twitter.com). Text, author, date and media are
 *   fetched at build time and drawn in the site's style (see tweets.ts).
 * - image: a file in src/assets/bookmarks/ (jpg, png, webp), optimized on build.
 * - video: <name>.mp4 in src/assets/bookmarks/, with <name>.jpg (its first frame) as
 *   the poster. Shows the poster and a play button; plays with sound and controls.
 *   Encode with `swift scripts/encode-video.swift <src> <name>.mp4 <name>.jpg 1600
 *   4500000 --audio` (without --audio the sound is dropped).
 * - note: a few lines of text.
 * - link: a site or article, with its title.
 *
 * Any block takes a `caption` (shown under it) and a `source` (a link to where it
 * came from, shown as its domain).
 */

interface Common {
  caption?: string;
  source?: string;
}

export type Bookmark =
  | ({ type: 'tweet'; url: string } & Common)
  | ({ type: 'image'; file: string; alt: string } & Common)
  | ({ type: 'video'; file: string; alt: string } & Common)
  | ({ type: 'note'; text: string } & Common)
  | ({ type: 'link'; url: string; title: string } & Common);

export const bookmarks: Bookmark[] = [
  // ----- Examples of each block, to replace with real ones -----
  {
    type: 'tweet',
    url: 'https://x.com/jack/status/20',
    caption: 'Example: a tweet from its link, drawn in the site’s style. A caption can go under it too.',
  },
  {
    type: 'image',
    file: 'example-photo.webp',
    alt: 'Copacabana at dusk',
    caption: 'Example: an image with a caption underneath.',
  },
  {
    type: 'note',
    text: 'Example: a note. A thought, a quote, something to come back to.',
  },
  {
    type: 'video',
    file: 'example-clip.mp4',
    alt: 'Thermal printer animation',
    caption: 'Example: a video with sound, a play button and a caption.',
  },

  // ----- References for this site (from the design direction) -----
  {
    type: 'link',
    url: 'https://open-systems.co',
    title: 'Open Systems',
    caption: 'The north star for this site: simple, and everything a keystroke away.',
  },
  {
    type: 'link',
    url: 'https://pedroajo.com',
    title: 'Pedro Ajo',
  },
  {
    type: 'link',
    url: 'https://austen.fun',
    title: 'Austen',
    caption: 'Grids.',
  },
  {
    type: 'link',
    url: 'https://nicotherin.com',
    title: 'Nico Therin',
    caption: 'The photo zoom.',
  },
  {
    type: 'link',
    url: 'https://pabloescudero.com',
    title: 'Pablo Escudero',
  },
];

/** "open-systems.co" from "https://www.open-systems.co/about". */
export const domain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};
