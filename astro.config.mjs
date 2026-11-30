// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.joelbidal.com.ar',
  trailingSlash: 'ignore',
  // Old Webflow URLs that must keep working after the move.
  redirects: {
    '/lets-talk': '/contact',
    '/works': '/',
    '/explorations': '/?filter=explorations',
    // TODO: point /resume at the PDF once it is copied from the Webflow CDN into /public.
    // TODO: add '/bluehue' -> its Netlify URL, and the archived sideproject routes.
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
