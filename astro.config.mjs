// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.joelbidal.com.ar',
  trailingSlash: 'ignore',
  // Every page is prerendered (static). Only routes that set `prerender = false`
  // (the contact endpoint) run as Vercel functions. The adapter also turns the
  // redirects below into real HTTP redirects instead of meta-refresh pages.
  adapter: vercel(),
  // Geist, from the @fontsource files already installed (no network at build): latin
  // only and woff2 only, preloaded where the page asks (<Font> in Base.astro), with a
  // fallback whose metrics are adjusted to Geist's, so text doesn't move when it swaps
  // in (Contact's title used to shift the form: CLS 0.32 on phones, Dec 9, 2026).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist Sans',
      cssVariable: '--font-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', display: 'swap', src: ['@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff2'] },
          { weight: 500, style: 'normal', display: 'swap', src: ['@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff2'] },
          { weight: 600, style: 'normal', display: 'swap', src: ['@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff2'] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      options: {
        variants: [
          { weight: 400, style: 'normal', display: 'swap', src: ['@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2'] },
          { weight: 500, style: 'normal', display: 'swap', src: ['@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2'] },
        ],
      },
    },
  ],
  // Tweet photos and avatars on /bookmarks: downloaded and optimized on build.
  image: { domains: ['pbs.twimg.com'] },
  // Old Webflow URLs that must keep working after the move (from the Webflow sitemap, Dec 1, 2026).
  redirects: {
    '/lets-talk': '/contact',
    '/explorations': '/?filter=designs',
    // /works was the Webflow list of sideprojects; the playground now lives in About.
    '/playground': '/about#playground',
    '/works': '/about#playground',
    // Playground projects, now grouped under /playground.
    '/works/flip': '/playground/flip-animation',
    '/works/cursor-coordinates': '/playground/cursor-coordinates',
    '/archive/frames': '/playground/frames-archive',
    '/works/stamp-card': '/playground/stamp-card',
    '/works/the-carpentry-slide': '/playground/the-carpentry-slide',
    '/works/detail': '/playground/transaction-detail',
    '/works/perspective-cards': '/playground/perspective-cards',
    '/works/scramble': '/playground/scramble-animation',
    '/works/text-reveal': '/playground/text-reveal',
    '/works/scanner-text': '/playground/scanner-text',
    '/works/webflow-apps': '/playground/webflow-apps',
    '/works/stack-videos': '/playground/stack-videos',
    // Older Webflow redirects (exported Dec 3, 2026), pointed straight at the final page.
    '/works/trendings': '/playground/the-carpentry-slide',
    '/works/apps-animation': '/playground/webflow-apps',
    '/works/stack-web': '/playground/stack-videos',
    '/shoot-by-me': '/playground/shoot-by-me',
    '/rio': '/playground/rio',
    '/rio/gallery': '/playground/rio/gallery',
    // Discarded sideprojects: back to the list.
    '/works/summer-camp': '/about#playground',
    '/works/switch': '/about#playground',
    '/works/nike-jordan': '/about#playground',
    '/works/dalmina': '/about#playground',
    '/dalmina/lookbook': '/about#playground',
    '/works/crystallized-object': '/about#playground',
    '/works/macos-switcher': '/about#playground',
    '/works/clip-path-buttons': '/about#playground',
    '/works/highlight-marker': '/about#playground',
    '/works/reveal': '/about#playground',
    '/works/nike-3d-hero': '/about#playground',
    // Bluehue lives on Netlify (Webflow already sends it there).
    '/bluehue': 'https://comforting-palmier-7d8f71.netlify.app/',
    // The link Joel shares for his CV. A 302, not a 301: browsers don't keep it, so the
    // link always leads to the current file (public/joel-bidal-resume.pdf).
    '/resume': { status: 302, destination: '/joel-bidal-resume.pdf' },
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  env: {
    schema: {
      // Set these in Vercel (Project → Settings → Environment Variables) and in a local .env.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Inbox(es) that receive the contact form, comma-separated. Defaults to site.email.
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Sender. joelbidal.com.ar is verified in Resend; the address needs no real inbox.
      CONTACT_FROM: envField.string({
        context: 'server',
        access: 'secret',
        default: 'Joel Bidal Website <contact@joelbidal.com.ar>',
      }),
      // Upstash Redis (Vercel → Storage), for the likes on /bookmarks. Without them the hearts don't show.
      KV_REST_API_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      KV_REST_API_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Set by Vercel on every build: 'production' (main) or 'preview' (develop). Anything
      // but production is kept out of search engines (Base.astro, robots.txt, headers).
      VERCEL_ENV: envField.enum({
        context: 'server',
        access: 'public',
        values: ['production', 'preview', 'development'],
        optional: true,
      }),
    },
  },
});
