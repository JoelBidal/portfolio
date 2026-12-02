/**
 * Rio: photos from Joel's first trip to Rio de Janeiro (May 2024), in the order of
 * the Webflow gallery. Files in src/assets/playground/rio/ (resized to 2000px WebP;
 * the full-size originals stay in originals/webflow/rio-full/, out of git).
 * `tall` cells span both rows of the strip; `bottom` crops keep the bottom edge.
 */
export interface RioPhoto {
  file: string;
  /** When it was shot, from the camera file name. */
  taken: string;
  tall?: boolean;
  bottom?: boolean;
}

export const rioPhotos: RioPhoto[] = [
  { file: 'rio-01.webp', taken: '2024-05-07 17.02.56', bottom: true },
  { file: 'rio-02.webp', taken: '2024-05-07 16.28.50' },
  { file: 'rio-03.webp', taken: '2024-05-07 16.58.45', bottom: true },
  { file: 'rio-04.webp', taken: '2024-05-07 14.20.15', bottom: true },
  { file: 'rio-05.webp', taken: '2024-05-09 13.22.52', tall: true, bottom: true },
  { file: 'rio-06.webp', taken: '2024-05-09 11.36.05' },
  { file: 'rio-07.webp', taken: '2024-05-08 17.15.34', bottom: true },
  { file: 'rio-08.webp', taken: '2024-05-09 11.13.15' },
  { file: 'rio-09.webp', taken: '2024-05-08 16.30.47', bottom: true },
  { file: 'rio-10.webp', taken: '2024-05-08 12.03.37', tall: true, bottom: true },
  { file: 'rio-11.webp', taken: '2024-05-08 14.10.21', bottom: true },
  { file: 'rio-12.webp', taken: '2024-05-08 13.07.39', bottom: true },
  { file: 'rio-13.webp', taken: '2024-05-08 16.18.16' },
  { file: 'rio-14.webp', taken: '2024-05-09 15.15.36' },
  { file: 'rio-15.webp', taken: '2024-05-10 11.18.59', tall: true },
  { file: 'rio-16.webp', taken: '2024-05-09 16.12.39', bottom: true },
  { file: 'rio-17.webp', taken: '2024-05-09 15.22.22' },
  { file: 'rio-18.webp', taken: '2024-05-09 13.25.58', tall: true, bottom: true },
  { file: 'rio-19.webp', taken: '2024-05-09 15.18.37' },
  { file: 'rio-20.webp', taken: '2024-05-09 13.31.10' },
  { file: 'rio-21.webp', taken: '2024-05-10 11.18.31', bottom: true },
  { file: 'rio-22.webp', taken: '2024-05-09 14.05.56' },
  { file: 'rio-23.webp', taken: '2024-05-10 17.30.27', tall: true, bottom: true },
  { file: 'rio-24.webp', taken: '2024-05-12 20.28.25' },
  { file: 'rio-25.webp', taken: '2024-05-12 16.04.32', bottom: true },
  { file: 'rio-26.webp', taken: '2024-05-09 13.32.01', tall: true },
  { file: 'rio-27.webp', taken: '2024-05-11 17.54.56' },
  { file: 'rio-28.webp', taken: '2024-05-12 14.09.00', bottom: true },
  { file: 'rio-29.webp', taken: '2024-05-12 13.55.06', bottom: true },
  { file: 'rio-30.webp', taken: '2024-05-11 16.59.14', tall: true, bottom: true },
  { file: 'rio-31.webp', taken: '2024-05-11 10.59.18' },
  { file: 'rio-32.webp', taken: '2024-05-10 17.28.26', bottom: true },
  { file: 'rio-33.webp', taken: '2024-05-10 17.47.51', tall: true, bottom: true },
  { file: 'rio-34.webp', taken: '2024-05-07 11.55.53', bottom: true },
  { file: 'rio-35.webp', taken: '2024-05-07 17.20.56' },
  { file: 'rio-36.webp', taken: '2024-05-07 16.44.19', bottom: true },
  { file: 'rio-37.webp', taken: '2024-05-08 17.23.23', bottom: true },
  { file: 'rio-38.webp', taken: '2024-05-09 11.15.44' },
  { file: 'rio-39.webp', taken: '2024-05-08 16.44.37', bottom: true },
  { file: 'rio-40.webp', taken: '2024-05-08 16.30.21' },
  { file: 'rio-41.webp', taken: '2024-05-08 11.46.51', bottom: true },
  { file: 'rio-42.webp', taken: '2024-05-07 16.58.58' },
  { file: 'rio-43.webp', taken: '2024-05-08 17.16.19', bottom: true },
  { file: 'rio-44.webp', taken: '2024-05-08 16.13.16' },
  { file: 'rio-45.webp', taken: '2024-05-08 16.00.33' },
  { file: 'rio-46.webp', taken: '2024-05-10 11.16.43' },
  { file: 'rio-47.webp', taken: '2024-05-09 15.16.36', bottom: true },
  { file: 'rio-48.webp', taken: '2024-05-09 15.42.30' },
  { file: 'rio-49.webp', taken: '2024-05-09 13.43.35' },
  { file: 'rio-50.webp', taken: '2024-05-09 15.08.50' },
  { file: 'rio-51.webp', taken: '2024-05-10 11.18.01', bottom: true },
  { file: 'rio-52.webp', taken: '2024-05-10 11.16.14' },
  { file: 'rio-53.webp', taken: '2024-05-12 16.25.40', bottom: true },
  { file: 'rio-54.webp', taken: '2024-05-09 15.02.54' },
  { file: 'rio-55.webp', taken: '2024-05-12 15.49.15', bottom: true },
  { file: 'rio-56.webp', taken: '2024-05-12 16.06.01', bottom: true },
  { file: 'rio-57.webp', taken: '2024-05-10 13.40.23', bottom: true },
  { file: 'rio-58.webp', taken: '2024-05-09 13.21.35', bottom: true },
  { file: 'rio-59.webp', taken: '2024-05-10 17.45.13', bottom: true },
  { file: 'rio-60.webp', taken: '2024-05-12 15.49.05', bottom: true },
  { file: 'rio-61.webp', taken: '2024-05-12 15.49.55', bottom: true },
  { file: 'rio-62.webp', taken: '2024-05-10 11.21.59', bottom: true },
  { file: 'rio-63.webp', taken: '2024-05-11 17.17.23' },
  { file: 'rio-64.webp', taken: '2024-05-10 17.54.12', bottom: true },
];
