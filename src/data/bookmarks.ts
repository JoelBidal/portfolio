/**
 * Bookmarks (/bookmarks): references, notes, tweets, images and videos that spark
 * something. Shown newest first, in this order: add new ones at the top.
 *
 * - tweet: just the link (x.com or twitter.com). Text, author, date and media are
 *   fetched at build time and drawn in the site's style (see tweets.ts). Long posts
 *   come cut at ~275 characters (shown with "Read more on X"); paste the whole
 *   text in `text` to show it all.
 * - image: a file in src/assets/bookmarks/ (jpg, png, webp), optimized on build.
 * - video: <name>.mp4 in src/assets/bookmarks/, with <name>.jpg (its first frame) as
 *   the poster. Shows the poster and a play button; plays with sound and controls.
 *   Keep the source in originals/bookmarks/ and encode with `swift
 *   scripts/encode-video.swift <src> <name>.mp4 <name>.jpg 1280 1200000 --audio`
 *   (without --audio the sound is dropped; add `--poster-at 5` if it opens on black).
 * - note: a few lines of text, and `by` for a quote's author.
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
  | ({ type: 'tweet'; url: string; text?: string } & Common)
  | ({ type: 'image'; file: string; alt: string } & Common)
  | ({ type: 'video'; file: string; alt: string } & Common)
  | ({ type: 'note'; text: string; by?: string } & Common)
  | ({ type: 'link'; url: string; title: string } & Common);

export const bookmarks: Bookmark[] = [
  {
    type: 'tweet',
    url: 'https://x.com/MacMiller/status/1024527616789889024',
  },
  {
    type: 'image',
    file: 'bookmark_17.jpeg',
    alt: 'Two people smiling in front of a wooden house',
  },
  {
    type: 'tweet',
    url: 'https://x.com/rauchg/status/1926188308280864959',
  },
  {
    type: 'image',
    file: 'bookmark_00.jpeg',
    alt: 'Steve Jobs on the phone, in a cap, black and white',
  },
  {
    type: 'video',
    file: 'steve.mp4',
    alt: 'Steve Jobs on stage',
  },
  {
    type: 'image',
    file: 'bookmark_15.jpeg',
    alt: 'Nike’s early principles, typed as a list: “Our business is change…”',
  },
  {
    type: 'note',
    text: '“You got to trust your gut and do what you feel is right, and that’s where the really great works come from.”',
    by: 'David Carson',
  },
  {
    type: 'image',
    file: 'bookmark_02.jpeg',
    alt: 'Dieter Rams at work in his white studio',
  },
  {
    type: 'image',
    file: 'bookmark_16.jpeg',
    alt: 'Hand-drawn notecards linking doubt, “I know”, confidence, action and faith',
  },
  {
    type: 'video',
    file: 'dieter.mp4',
    alt: 'Dieter Rams at home, by the pool and his bonsai',
    caption: 'Rams',
  },
  {
    type: 'tweet',
    url: 'https://x.com/evilrabbit_/status/2061980602853945424',
  },
  {
    type: 'image',
    file: 'bookmark_01.jpeg',
    alt: 'Dieter Rams sitting at a stone table with blue chairs in his garden',
  },
  {
    type: 'image',
    file: 'bookmark_04.png',
    alt: 'Steve Jobs’ email to himself: “You can’t plan to meet the people who will change your life”',
  },
  {
    type: 'tweet',
    url: 'https://x.com/kafkaex/status/2020279300692262915',
  },
  {
    type: 'image',
    file: 'bookmark_03.png',
    alt: 'Steve Jobs and Jony Ive looking up and smiling',
  },
  {
    type: 'tweet',
    url: 'https://x.com/justinbieber/status/1944421439505109309',
  },
  {
    type: 'image',
    file: 'bookmark_05.png',
    alt: 'A transparent monitor on a clear glass stand',
  },
  {
    type: 'tweet',
    url: 'https://x.com/naval/status/1906923593667420623',
  },
  {
    type: 'image',
    file: 'bookmark_06.png',
    alt: 'The back of a shaved head with a tattoo of closing head and opening body HTML tags on the neck',
  },
  {
    type: 'image',
    file: 'bookmark_07.png',
    alt: 'A bentwood chair wrapped around a white column',
  },
  {
    type: 'image',
    file: 'bookmark_08.png',
    alt: 'Notes on motion: use it only when it clarifies a change, never for decoration',
  },
  {
    type: 'image',
    file: 'bookmark_09.png',
    alt: 'Highlighted text on the “eye for design” growing faster than the skill',
  },
  {
    type: 'image',
    file: 'bookmark_10.png',
    alt: 'A book page with Steve Jobs’ 2007 words on making something wonderful',
  },
  {
    type: 'image',
    file: 'bookmark_11.png',
    alt: 'Steve Jobs smiling, close-up portrait in black and white',
  },
  {
    type: 'image',
    file: 'bookmark_12.png',
    alt: 'Two people at a white table under a large tree on a lawn',
  },
  {
    type: 'image',
    file: 'bookmark_13.png',
    alt: 'A man sitting on a terrace wall under a tree at sunset',
  },
  {
    type: 'image',
    file: 'bookmark_14.png',
    alt: 'Two people in a room with a piano and a view of the sea',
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
