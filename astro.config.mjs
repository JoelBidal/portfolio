// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.joelbidal.com.ar',
  trailingSlash: 'ignore',
  // Every page is prerendered (static). Only routes that set `prerender = false`
  // (the contact endpoint) run as Vercel functions. The adapter also turns the
  // redirects below into real HTTP redirects instead of meta-refresh pages.
  adapter: vercel(),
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
    },
  },
});
