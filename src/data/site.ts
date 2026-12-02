export const site = {
  name: 'Joel Bidal',
  role: 'Web developer & designer',
  location: 'Rosario, Argentina',
  timeZone: 'America/Argentina/Cordoba',
  email: 'hello@joelbidal.com.ar',
  openToWork: true,
  // TODO: copy the resume PDF from the Webflow CDN into /public and keep this path.
  resume: '/joel-bidal-resume.pdf',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/joelbidal/' },
    { label: 'X', href: 'https://twitter.com/joelbidal5' },
    { label: 'GitHub', href: 'https://github.com/joelbidal' },
  ],
} as const;

/** Contact form chips. Shared by the page and the endpoint, which rejects anything else. */
export const projectTypes = ['Website', 'Design', 'Development', 'Photography', 'Other'] as const;

/** Main navigation. `key` is the keyboard shortcut. */
export const nav = [
  { label: 'Index', href: '/', key: '1' },
  { label: 'Playground', href: '/playground', key: '2' },
  { label: 'Photography', href: '/photography', key: '3' },
  { label: 'About', href: '/about', key: '4' },
  { label: 'Contact', href: '/contact', key: '5' },
] as const;

/** Pages outside the nav, still listed in the command palette. */
export const morePages = [{ label: 'Bookmarks', href: '/bookmarks' }] as const;
