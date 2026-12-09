/**
 * Google Analytics 4 + Hotjar, loaded only on the real domain (never in dev or on
 * Vercel previews). Visitors from the EU/EEA, the UK and Switzerland (GDPR and its
 * copies) are asked first: nothing loads until they accept. Everyone else gets a
 * notice and analytics load right away (Joel, Dec 9, 2026: keep as many visits as
 * the law allows). The tags are added when the browser is idle, after the page has
 * loaded, so they never compete with the page's own images and videos.
 *
 * Page views on client-side navigations (ClientRouter uses the History API) are
 * picked up by GA4's enhanced measurement ("page changes based on browser history
 * events", on by default) and by Hotjar's own URL tracking.
 */
import { site } from '../data/site';

const KEY = 'consent';
export type Consent = 'granted' | 'denied';

export function storedConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function storeConsent(value: Consent) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* private mode: the choice lasts this visit */
  }
}

/** EU members and their outermost regions (own ISO codes), the EEA, the UK, Switzerland. */
const ASK_FIRST = new Set(
  (
    'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' +
    'AX GF GP MQ RE YT MF IS LI NO GB CH'
  ).split(' '),
);
/** Time zones of the same places, for when the country isn't known (dev, a failed request). */
const askFirstZone = (tz: string) =>
  tz.startsWith('Europe/') ||
  /^(Atlantic\/(Canary|Madeira|Azores|Reykjavik)|Africa\/Ceuta|Indian\/(Reunion|Mayotte)|America\/(Cayenne|Guadeloupe|Martinique|Marigot))$/.test(tz);

/**
 * Whether this visitor must accept before analytics load. The country comes from
 * Vercel's IP geolocation (/api/geo, no third party); without it, the time zone
 * decides. When in doubt, ask.
 */
let asking: Promise<boolean> | undefined;
export function mustAsk(): Promise<boolean> {
  // Once per visit (the notice and the palette both ask).
  return (asking ??= lookUp());
}
async function lookUp(): Promise<boolean> {
  try {
    const res = await fetch('/api/geo', { signal: AbortSignal.timeout(2500) });
    const { code } = (await res.json()) as { code?: string };
    if (code) return ASK_FIRST.has(code.toUpperCase());
  } catch {
    /* fall through to the time zone */
  }
  try {
    return askFirstZone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');
  } catch {
    return true;
  }
}

let loaded = false;

export function loadAnalytics() {
  const { hosts, gaId, hotjarId } = site.analytics;
  if (loaded || !(hosts as readonly string[]).includes(location.hostname)) return;
  loaded = true;
  const start = () => {
    const w = window as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    // Google tag: the snippet from GA, without the inline script.
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      // gtag needs the arguments object itself, not an array.
      w.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
    };
    w.gtag('js', new Date());
    w.gtag('config', gaId);
    add(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
    // Hotjar: the same queue its snippet sets up.
    w.hj =
      w.hj ||
      function () {
        (w.hj.q = w.hj.q || []).push(arguments); // eslint-disable-line prefer-rest-params
      };
    w._hjSettings = { hjid: hotjarId, hjsv: 6 };
    add(`https://static.hotjar.com/c/hotjar-${hotjarId}.js?sv=6`);
  };
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1500));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

function add(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
}
