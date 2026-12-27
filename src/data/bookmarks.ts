/**
 * Bookmarks (/bookmarks): references, notes, tweets, images and videos that spark
 * something. Newest first: add new ones at the top. On the page the tweets are dealt
 * evenly among the other blocks (they came in runs), and `first` always opens it.
 *
 * - tweet: just the link (x.com or twitter.com). Text, author, date and media are
 *   fetched at build time and drawn in the site's style (see tweets.ts). Long posts
 *   come cut at ~275 characters (shown with "Read more on X"); paste the whole
 *   text in `text` to show it all. With `videoOnly: true` (and an `alt`) only the
 *   post's video shows, as a video block with no card (handy when there's no
 *   text worth keeping); it falls back to the card if the video can't be had.
 * - image: a file in src/assets/bookmarks/ (jpg, png, webp), optimized on build.
 * - video: <name>.mp4 in src/assets/bookmarks/, with <name>.jpg (its first frame) as
 *   the poster. Shows the poster and a play button; plays with sound and controls.
 *   Keep the source in originals/bookmarks/ and encode with `swift
 *   scripts/encode-video.swift <src> <name>.mp4 <name>.jpg 1280 1200000 --audio`
 *   (without --audio the sound is dropped; add `--poster-at 5` if it opens on black).
 * - note: a few lines of text, and `by` for a quote's author. `id`: a short, fixed
 *   name for its likes (the text may change).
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
  | ({ type: 'tweet'; url: string; text?: string; videoOnly?: boolean; alt?: string } & Common)
  | ({ type: 'image'; file: string; alt: string } & Common)
  | ({ type: 'video'; file: string; alt: string } & Common)
  | ({ type: 'note'; id: string; text: string; by?: string } & Common)
  | ({ type: 'link'; url: string; title: string } & Common);

const list: Bookmark[] = [
  { type: 'tweet', url: 'https://x.com/felipedotdesign/status/2137220154933080110' },
  {
    type: 'tweet',
    url: 'https://x.com/RandomCadres/status/2135126532763034057',
    videoOnly: true,
    alt: 'A bright light flaring in the dark, crossed by a thin violet streak',
    source: 'https://x.com/RandomCadres/status/2135126532763034057',
  },
  {
    type: 'tweet',
    url: 'https://x.com/2025pics/status/2134756990367002750',
    videoOnly: true,
    alt: 'Someone swimming in a blue lake, facing a range of snowy mountains',
    source: 'https://x.com/2025pics/status/2134756990367002750',
  },
  { type: 'tweet', url: 'https://x.com/gangermag/status/2133222887066677386' },
  { type: 'tweet', url: 'https://x.com/toomuchliving/status/2133426664873021772' },
  { type: 'tweet', url: 'https://x.com/vish6l/status/2130935687637803049' },
  {
    type: 'image',
    file: 'bookmark_33.jpeg',
    alt: 'A glass-topped desk in a concrete studio: a monitor showing a photo being edited, a laptop, a camera, an orange hard drive and a bare-bulb lamp on a tripod',
  },
  { type: 'tweet', url: 'https://x.com/iamnotsrc/status/2131472838653587474' },
  { type: 'tweet', url: 'https://x.com/linkinpark/status/1831845910084776081' },
  { type: 'tweet', url: 'https://x.com/9th/status/1831724176090026046' },
  { type: 'tweet', url: 'https://x.com/colderoshay/status/1830719199251177634' },
  { type: 'tweet', url: 'https://x.com/kotecinho/status/1829123684260364630' },
  {
    type: 'image',
    file: 'bookmark_32.jpeg',
    alt: 'A man in a hoodie playing a small mixer on the street, its coiled cable running to the headphones of a woman walking past',
  },
  { type: 'tweet', url: 'https://x.com/creativedeprtmt/status/1805071608031359112' },
  { type: 'tweet', url: 'https://x.com/4AAAAart/status/1804896080103973353' },
  { type: 'tweet', url: 'https://x.com/jaden/status/1804270281026089402' },
  { type: 'tweet', url: 'https://x.com/adamfuhrer/status/1791164263471415551' },
  { type: 'tweet', url: 'https://x.com/rehamfio/status/2129194123773038986' },
  { type: 'tweet', url: 'https://x.com/vidsthatgohard/status/1821548640378241520' },
  { type: 'tweet', url: 'https://x.com/justinbieber/status/2114494793313358197' },
  {
    type: 'image',
    file: 'bookmark_26.jpg',
    alt: 'A study with tables stacked with magazines, opening through a glass wall onto a garden, a calligraphy scroll on the wall',
  },
  { type: 'tweet', url: 'https://x.com/liamgallagher/status/2078935450278826111' },
  { type: 'tweet', url: 'https://x.com/kogisorio/status/2071883628771201280' },
  {
    type: 'image',
    file: 'bookmark_27.jpeg',
    alt: 'A boy in an Argentina shirt juggling a football in front of a stone relief of a horseman',
  },
  { type: 'tweet', url: 'https://x.com/justinbieber/status/2039062210853609912' },
  {
    type: 'image',
    file: 'bookmark_28.jpeg',
    alt: 'A lone figure on a huge dome under a ring of lights and falling beams, in smoke, above the crowd',
    caption: 'YE live at SoFi LA (2026) Photographed by Cactus Kish.',
  },
  {
    type: 'image',
    file: 'bookmark_29.jpeg',
    alt: 'A film still: a man with a moustache in low light, an earpiece in his ear',
  },
  { type: 'tweet', url: 'https://x.com/emmards/status/1910254735262904573' },
  { type: 'tweet', url: 'https://x.com/FigsFromPlums/status/1893375455434248640' },
  { type: 'tweet', url: 'https://x.com/elan_miller/status/1867601569832972763' },
  {
    type: 'image',
    file: 'bookmark_30.jpeg',
    alt: 'A glass-walled room above a wooded valley, a red Nord Lead 2 and a small keyboard on the floor among cables and headphones',
  },
  {
    type: 'image',
    file: 'bookmark_31.jpg',
    alt: 'Rocket engines firing at dusk, a column of flame and orange smoke above the sea',
  },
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
    id: 'finish-something',
    text: "Finish something. Anything. Stop researching, planning, and preparing to do the work and just do the work. It doesn't matter how good or how bad it is. You don't need to set the world on fire with your first try. You just need to prove to yourself that you have what it takes to produce something. There are no artists, athletes, entrepreneurs, or scientists who became great by half-finishing their work. Stop debating what you should make and just make something.",
    by: 'Unknown',
  },
  {
    type: 'image',
    file: 'bookmark_02.jpg',
    alt: 'Dieter Rams at work in his white studio',
  },
  {
    type: 'tweet',
    url: 'https://x.com/justinbieber/status/2127150860119707719',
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
    type: 'image',
    file: 'bookmark_25.jpeg',
    alt: "Anthony Bourdain's Les Halles Cookbook by Anthony Bourdain.",
    caption: "Anthony Bourdain's Les Halles Cookbook by Anthony Bourdain."
  },
  {
    type: 'tweet',
    url: 'https://x.com/evilrabbit_/status/2061980602853945424',
  },
  {
    type: 'note',
    id: 'bourdain-enjoy-the-ride',
    text: '“Eat at a local restaurant tonight. Get the cream sauce. Have a cold pint at 4 o’clock in a mostly empty bar. Go somewhere you’ve never been. Listen to someone you think may have nothing in common with you. Order the steak rare. Eat an oyster. Be open to a world where you may not understand or agree with the person next to you, but have a drink with them anyways. Eat slowly. Tip your server. Check in on your friends. Check in on yourself. Enjoy the ride.”',
    by: 'Anthony Bourdain',
  },
  {
    type: 'image',
    file: 'bookmark_01.jpg',
    alt: 'Dieter Rams sitting at a stone table with blue chairs in his garden',
  },
  {
    type: 'image',
    file: 'bookmark_04.png',
    alt: "The image shows a screenshot of a June 7, 2005 email draft from Steve Jobs to himself with the subject 'You can't plan to meet the people who will change your life', part of The Steve Jobs Archive collection.",
    caption: "The image shows a screenshot of a June 7, 2005 email draft from Steve Jobs to himself with the subject 'You can't plan to meet the people who will change your life', part of The Steve Jobs Archive collection.",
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
    type: 'image',
    file: 'bookmark_05.png',
    alt: 'A transparent monitor on a clear glass stand',
  },
  {
    type: 'video',
    file: 'anthony.mp4',
    alt: 'Hands opening an oyster with a knife',
  },
  {
    type: 'tweet',
    url: 'https://x.com/naval/status/1906923593667420623',
  },
  {
    type: 'image',
    file: 'bookmark_07.png',
    alt: 'A bentwood chair wrapped around a white column',
  },
  {
    type: 'tweet',
    url: 'https://x.com/historyinmemes/status/1654287719084826630',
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
    type: 'tweet',
    url: 'https://x.com/raunofreiberg/status/2125641835003654572',
  },
  {
    type: 'image',
    file: 'bookmark_11.png',
    alt: 'Steve Jobs smiling, close-up portrait in black and white',
  },
  {
    type: 'tweet',
    url: 'https://x.com/Bourdain/status/993005310611619840',
  },
  {
    type: 'note',
    id: 'carson-trust-your-gut',
    text: '“You got to trust your gut and do what you feel is right, and that’s where the really great works come from.”',
    by: 'David Carson',
  },
  {
    type: 'image',
    file: 'bookmark_12.png',
    alt: 'Matthew McConaughey and Rick Rubin',
    caption: 'Matthew McConaughey and Rick Rubin',
  },
  {
    type: 'tweet',
    url: 'https://x.com/oo_kk_aa/status/1805909854433038352',
  },
  {
    type: 'image',
    file: 'bookmark_13.png',
    alt: 'A man sitting on a terrace wall under a tree at sunset',
  },
  {
    type: 'image',
    file: 'bookmark_14.png',
    alt: 'Dunno / Mac Miller',
    caption: 'Dunno / Mac Miller',
  },
  {
    type: 'tweet',
    url: 'https://x.com/CharlesPattson/status/1698391107783037379',
  },
  {
    type: 'note',
    id: 'anthony-bourdain-raised',
    text: 'Anthony Bourdain raised a whole generation of millennials who will book a flight alone, eat at the bar, and do whatever the fuck they want.',
    by: 'Anthony Bourdain',
  },
  {
    type: 'image',
    file: 'bookmark_18.jpeg',
    alt: 'A talk slide: “You need artists to make art. Because machines don’t suffer.”',
  },
  {
    type: 'image',
    file: 'bookmark_19.jpeg',
    alt: 'Braun Nizo Super 8',
    caption: 'Braun Nizo Super 8',
  },
  {
    type: 'tweet',
    url: 'https://x.com/BourdainFanClub/status/2130001090385182988',
  },
  {
    type: 'image',
    file: 'bookmark_21.jpeg',
    alt: 'A film still of two people in bed, subtitled “You dream in a language that I can’t understand.”',
    caption: "Past Lives (2023) directed by Celine Song"
  },
  {
    type: 'image',
    file: 'bookmark_22.jpeg',
    alt: 'A Breaking Bad still with the subtitle “Today is the first day of the rest of your life.”',
  },
  {
    type: 'tweet',
    url: 'https://x.com/joepease/status/1629543330144190464',
  },
  {
    type: 'image',
    file: 'bookmark_23.jpeg',
    alt: 'A man at a desk in a studio crowded with books and computers, black and white',
  },
  {
    type: 'image',
    file: 'bookmark_24.jpeg',
    alt: 'A hand holding a medium format camera, the street seen through its viewfinder',
  },
  {
    type: 'tweet',
    url: 'https://x.com/NostosLit/status/2116613981481893922',
  },
];

/** Always the first block (Joel). */
const first = 'https://x.com/MacMiller/status/1024527616789889024';

/**
 * Tweets were bookmarked in runs, and side by side they read as a timeline: deal
 * them evenly through the other blocks, each kind keeping its own order (newest
 * first). The masonry fills columns in list order, so apart here means apart there.
 */
function spread(items: Bookmark[]) {
  // A videoOnly tweet shows as a video, so it's dealt like one.
  const card = (b: Bookmark) => b.type === 'tweet' && !b.videoOnly;
  const tweets = items.filter(card);
  const rest = items.filter((b) => !card(b));
  if (!tweets.length || !rest.length) return items;
  const step = items.length / tweets.length;
  const out: Bookmark[] = [...rest];
  // From the last slot back, so earlier insertions don't shift the later ones.
  for (let k = tweets.length - 1; k >= 0; k--) out.splice(Math.floor(step * k + step / 2), 0, tweets[k]);
  return out;
}

const pinned = list.filter((b) => b.type === 'tweet' && b.url === first);
export const bookmarks: Bookmark[] = [...pinned, ...spread(list.filter((b) => !pinned.includes(b)))];

/**
 * A stable id for a bookmark's likes, the same wherever it sits in the list: the
 * tweet's id, the file's name, the note's id, the link's address.
 */
export function bookmarkId(b: Bookmark): string {
  switch (b.type) {
    case 'tweet':
      return `tweet-${b.url.match(/\/status(?:es)?\/(\d+)/)?.[1] ?? b.url}`;
    case 'image':
    case 'video':
      return `file-${b.file.replace(/\.[^.]+$/, '')}`;
    case 'note':
      return `note-${b.id}`;
    case 'link':
      return `link-${b.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}`;
  }
}

/** "open-systems.co" from "https://www.open-systems.co/about". */
export const domain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};
