/**
 * Light by default; dark only when the visitor picks it with the toggle.
 * The first paint is handled by the inline script in the layout <head>.
 */

const STORAGE_KEY = 'theme';
type Theme = 'light' | 'dark';

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/** Match the browser UI (mobile address bar) to the page background. */
export function syncThemeColor(): void {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
}

/** Swap every color at once: no element lags behind on its own transition. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.dataset.theme = theme;
  syncThemeColor();
  void root.offsetWidth;
  requestAnimationFrame(() => root.classList.remove('theme-switching'));
}

export function toggleTheme(): void {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  applyTheme(next);
}
