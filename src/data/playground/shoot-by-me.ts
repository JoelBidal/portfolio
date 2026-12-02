/**
 * Shoot By Me: the gallery grid as it was on Webflow, in order. A 7-column grid
 * (5 under 768px) of photos and empty cells; `span` is the column span (`spanSm`
 * under 768px), `shift` nudges a photo up or down, `spacer` cells add a 150px gap.
 * Each photo has a film scan and, for most, a digital shot shown by the switch.
 */

export interface ShootCell {
  span: number;
  spanSm?: number;
  empty?: boolean;
  spacer?: boolean;
  shift?: 'top-100' | 'top-150' | 'bottom-100' | 'flex';
  film?: string;
  digital?: string;
}

export const shootCells: ShootCell[] = [
  { span: 3, spanSm: 2, film: 'film-01.webp', digital: 'digital-01.webp' },
  { span: 1, empty: true },
  { span: 3, spanSm: 3, shift: 'bottom-100', film: 'film-02.webp', digital: 'digital-02.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, spanSm: 2, film: 'film-03.webp' },
  { span: 1, empty: true },
  { span: 2, spanSm: 3, shift: 'bottom-100', film: 'film-04.webp', digital: 'digital-03.webp' },
  { span: 1, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 2, empty: true },
  { span: 2, spanSm: 3, shift: 'bottom-100', film: 'film-05.webp', digital: 'digital-04.webp' },
  { span: 1, empty: true },
  { span: 2, film: 'film-06.webp', digital: 'digital-05.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, spanSm: 5, film: 'film-07.webp', digital: 'digital-06.webp' },
  { span: 2, empty: true },
  { span: 2, spanSm: 2, shift: 'top-100', film: 'film-08.webp', digital: 'digital-07.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 2, spanSm: 3, film: 'film-09.webp', digital: 'digital-08.webp' },
  { span: 2, empty: true },
  { span: 3, spanSm: 5, shift: 'top-150', film: 'film-10.webp', digital: 'digital-09.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 1, empty: true },
  { span: 3, spanSm: 3, shift: 'top-100', film: 'film-11.webp', digital: 'digital-10.webp' },
  { span: 1, empty: true },
  { span: 2, shift: 'bottom-100', film: 'film-12.webp', digital: 'digital-11.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 4, spanSm: 5, shift: 'top-150', film: 'film-13.webp', digital: 'digital-12.webp' },
  { span: 3, empty: true },
  { span: 2, empty: true },
  { span: 3, spanSm: 2, shift: 'top-100', film: 'film-14.webp', digital: 'digital-13.webp' },
  { span: 2, spanSm: 3, film: 'film-15.webp', digital: 'digital-14.webp' },
  { span: 2, spanSm: 3, film: 'film-16.webp', digital: 'digital-15.webp' },
  { span: 5, empty: true, spacer: true },
  { span: 3, empty: true },
  { span: 2, shift: 'top-150', film: 'film-17.webp', digital: 'digital-16.webp' },
  { span: 1, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 1, empty: true },
  { span: 3, spanSm: 5, film: 'film-18.webp', digital: 'digital-17.webp' },
  { span: 3, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 4, empty: true },
  { span: 2, shift: 'top-150', film: 'film-19.webp', digital: 'digital-18.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, film: 'film-20.webp', digital: 'digital-19.webp' },
  { span: 1, empty: true },
  { span: 2, shift: 'top-100', film: 'film-21.webp', digital: 'digital-20.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, shift: 'top-100', film: 'film-22.webp' },
  { span: 1, empty: true },
  { span: 3, spanSm: 5, shift: 'bottom-100', film: 'film-23.webp', digital: 'digital-21.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, shift: 'flex', film: 'film-24.webp', digital: 'digital-22.webp' },
  { span: 2, empty: true },
  { span: 2, shift: 'top-100', film: 'film-25.webp', digital: 'digital-23.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 2, film: 'film-26.webp', digital: 'digital-20.webp' },
  { span: 2, empty: true },
  { span: 3, spanSm: 1, shift: 'top-100', film: 'film-27.webp', digital: 'digital-24.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 1, empty: true },
  { span: 3, spanSm: 2, shift: 'top-100', film: 'film-28.webp', digital: 'digital-25.webp' },
  { span: 2, empty: true },
  { span: 2, shift: 'top-150', film: 'film-29.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 3, film: 'film-30.webp' },
  { span: 2, shift: 'top-150', film: 'film-31.webp', digital: 'digital-26.webp' },
  { span: 2, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 4, empty: true },
  { span: 3, shift: 'top-150', film: 'film-32.webp', digital: 'digital-27.webp' },
  { span: 3, spanSm: 2, shift: 'top-150', film: 'film-33.webp', digital: 'digital-28.webp' },
  { span: 4, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 3, empty: true },
  { span: 2, shift: 'top-150', film: 'film-34.webp', digital: 'digital-29.webp' },
  { span: 6, empty: true, spacer: true },
  { span: 1, empty: true },
  { span: 3, spanSm: 5, shift: 'top-150', film: 'film-35.webp', digital: 'digital-30.webp' },
  { span: 4, empty: true },
  { span: 3, spanSm: 2, film: 'film-36.webp', digital: 'digital-31.webp' },
  { span: 1, empty: true },
  { span: 3, shift: 'top-150', film: 'film-37.webp', digital: 'digital-32.webp' },
  { span: 2, empty: true },
  { span: 3, spanSm: 5, shift: 'flex', film: 'film-38.webp', digital: 'digital-28.webp' },
  { span: 2, empty: true },
  { span: 6, empty: true, spacer: true },
  { span: 3, shift: 'flex', film: 'film-39.webp' },
];

/** The hero stack, bottom to top. */
export const shootHero = [
  { pos: 'fifth', film: 'hero-fifth-film.webp', digital: 'hero-fifth-digital.webp' },
  { pos: 'fourth', film: 'hero-fourth-film.webp', digital: 'hero-fourth-digital.webp' },
  { pos: 'third', film: 'hero-third-film.webp', digital: 'hero-third-digital.webp' },
  { pos: 'second', film: 'hero-second-film.webp', digital: 'hero-second-digital.webp' },
  { pos: 'first', film: 'hero-first-film.webp', digital: 'hero-first-digital.webp' },
] as const;

/** Joel's photos published on PhotoVogue (Vogue Italia), 2019. */
export const shootVogue: Array<{ file: string; href: string; date: string; wide?: boolean }> = [
  { file: 'vogue-01.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1887903', date: 'June 25, 2019' },
  { file: 'vogue-02.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1869810', date: 'June 18, 2019' },
  { file: 'vogue-03.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1805154', date: 'May 21, 2019', wide: true },
  { file: 'vogue-04.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1790542', date: 'May 15, 2019' },
  { file: 'vogue-05.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1737098', date: 'April 17, 2019' },
  { file: 'vogue-06.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1797768', date: 'May 20, 2019', wide: true },
  { file: 'vogue-07.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1725413', date: 'April 15, 2019' },
  { file: 'vogue-08.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1666434', date: 'March 12, 2019' },
  { file: 'vogue-09.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1748509', date: 'April 23, 2019', wide: true },
  { file: 'vogue-10.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1666412', date: 'March 12, 2019' },
  { file: 'vogue-11.webp', href: 'https://www.vogue.com/photovogue/photographers/183184/gallery#1624458', date: 'February 25, 2019' },
];
