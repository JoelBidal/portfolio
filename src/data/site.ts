export const site = {
  name: 'Joel Bidal',
  // The default page title after the name: the home hero's words, a builder first
  // (Joel isn't comfortable calling himself a designer yet).
  tagline: 'I build websites, and lately design them too',
  location: 'Rosario, Argentina',
  timeZone: 'America/Argentina/Cordoba',
  email: 'hello@joelbidal.com.ar',
  openToWork: true,
  // Google Analytics 4 and Hotjar (Joel's accounts, from the Webflow site). They load
  // only on the real domain and only after the visitor accepts cookies (CookieNotice).
  analytics: {
    hosts: ['joelbidal.com.ar', 'www.joelbidal.com.ar'],
    gaId: 'G-CVGVG6TWBR',
    hotjarId: 3824181,
  },
  // public/joel-bidal-resume.pdf (copied from Webflow, Dec 3, 2026); /resume redirects here.
  resume: '/joel-bidal-resume.pdf',
  // Link previews (Open Graph, X). The image: src/assets/og.(png|jpg|webp), any size
  // from 1200×630 up; it's cropped to 1200×630 and compressed on build. Until the
  // file is there no image is announced (Base.astro).
  social: {
    alt: 'Joel Bidal — I build websites, and lately design them too',
    x: '@joelbidal5',
  },
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/joelbidal/' },
    { label: 'X', href: 'https://twitter.com/joelbidal5' },
    { label: 'GitHub', href: 'https://github.com/joelbidal' },
    { label: 'Instagram', href: 'https://www.instagram.com/joelbidal/' },
  ],
} as const;

/** Placeholders for the contact form's "Favourite album": Joel's shelf on Deadwax
 * (https://deadwax-app.vercel.app/, Dec 4, 2026), shown in random order. */
export const albums = [
  'Frank Ocean, Blonde',
  'Mac Miller, Swimming',
  'The Smiths, The Queen Is Dead',
  'Kanye West, My Beautiful Dark Twisted Fantasy',
  'Arctic Monkeys, AM',
  'The Weeknd, Hurry Up Tomorrow',
  'Tems, Love Is A Kingdom',
  'The Killers, Hot Fuss',
  'Parcels, LOVED',
] as const;

/** Main navigation. `key` is the keyboard shortcut. */
export const nav = [
  { label: 'Index', href: '/', key: '1' },
  { label: 'Photography', href: '/photography', key: '2' },
  { label: 'Bookmarks', href: '/bookmarks', key: '3' },
  { label: 'About', href: '/about', key: '4' },
  { label: 'Contact', href: '/contact', key: '5' },
] as const;
