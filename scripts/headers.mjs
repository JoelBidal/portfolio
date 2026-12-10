// Security headers on every response (Joel, Dec 9, 2026). Runs after `astro build`
// (postbuild): the Vercel adapter writes its own .vercel/output/config.json (Build
// Output API), which doesn't take `headers` from vercel.json, so they're added to it
// here, as the first route with `continue` (it applies, then routing goes on).
//
// Left out on purpose: HSTS includeSubDomains (it would force HTTPS on every
// subdomain, DonWeb's webmail included; Vercel already sends HSTS for www) and a
// full Content-Security-Policy (GA, Hotjar and inline scripts would need listing;
// only frame-ancestors is set, so the site can't be framed elsewhere).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const FILE = '.vercel/output/config.json';
const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': "frame-ancestors 'self'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
};

if (!existsSync(FILE)) {
  console.warn(`[headers] ${FILE} not found: nothing to add (not a Vercel build?)`);
  process.exit(0);
}
// Previews (develop, shared without a login) stay out of search engines, files
// included (images, the CV): a header reaches what a meta tag can't. Vercel sets
// VERCEL_ENV on every build; production is left as is.
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
if (preview) HEADERS['X-Robots-Tag'] = 'noindex, nofollow';

const config = JSON.parse(readFileSync(FILE, 'utf8'));
config.routes = (config.routes ?? []).filter((r) => !(r.src === "/(.*)" && r.headers?.["X-Content-Type-Options"]));
config.routes.unshift({ src: '/(.*)', headers: HEADERS, continue: true });
writeFileSync(FILE, JSON.stringify(config, null, 2));
console.log(`[headers] ${Object.keys(HEADERS).length} headers added to ${FILE}${preview ? ' (preview: noindex)' : ''}`);
