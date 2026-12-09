/**
 * Google Analytics 4 + Hotjar, loaded only on the real domain (never in dev or on
 * Vercel previews) and only once the visitor has accepted cookies (CookieNotice).
 * The tags are added when the browser is idle, after the page has loaded, so they
 * never compete with the page's own images and videos.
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
