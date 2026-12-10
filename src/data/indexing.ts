import { VERCEL_ENV } from 'astro:env/server';

/**
 * Whether search engines may index this build. Only production (main) is: previews
 * (develop, shared without a login) carry noindex in a meta tag, an X-Robots-Tag header
 * (scripts/headers.mjs) and a robots.txt that disallows everything. Local builds have
 * no VERCEL_ENV and behave like production.
 */
export const indexable = VERCEL_ENV === undefined || VERCEL_ENV === 'production';
