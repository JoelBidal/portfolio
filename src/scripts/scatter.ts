/**
 * The photography field: places frames one per grid cell so they draw figures.
 * "Walkers" move down the grid a row at a time and a column sideways, dropping the
 * next frame where they stand, and bounce off the edges. Up to four walk at once on
 * wide grids; a new one often starts as a mirrored pair from the same cell, so the
 * frames open into Vs, cross into Xs and fold back into diamonds. Now and then a
 * stroke is two frames thick. Deterministic: the same count and columns always give
 * the same field, so it runs at build time (no-JS) and again in the browser when a
 * filter changes the list.
 */

export interface Spot {
  /** Grid column and row, 1-based (CSS grid lines). */
  col: number;
  row: number;
  /** Vertical alignment inside the row (rows are as tall as their tallest frame). */
  align: 'start' | 'center' | 'end';
}

export function scatter(count: number, cols: number, seed = 7): Spot[] {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const int = (n: number) => Math.floor(rnd() * n);
  const aligns = ['start', 'center', 'end'] as const;
  const wide = cols >= 6;

  const spots: Spot[] = [];
  const taken = new Set<string>();
  const free = (col: number, row: number) => col >= 0 && col < cols && !taken.has(`${col},${row}`);
  const put = (col: number, row: number) => {
    taken.add(`${col},${row}`);
    spots.push({ col: col + 1, row: row + 1, align: aligns[int(3)] });
  };

  type Walker = { col: number; dir: 1 | -1; left: number };
  let walkers: Walker[] = [];
  const most = wide ? 4 : 2;
  const least = wide ? 2 : 1;

  let row = 0;
  while (spots.length < count) {
    if (walkers.length < most && (walkers.length < least || rnd() < (wide ? 0.4 : 0.2))) {
      // Start away from the walkers around (best of four tries).
      const away = (c: number) => Math.min(99, ...walkers.map((w) => Math.abs(w.col - c)));
      let col = int(cols);
      for (let k = 0; k < 3; k++) {
        const c = int(cols);
        if (away(c) > away(col)) col = c;
      }
      const left = 3 + int(wide ? 6 : 4);
      if (wide && walkers.length <= most - 2 && rnd() < 0.55) {
        walkers.push({ col, dir: -1, left }, { col, dir: 1, left });
      } else {
        walkers.push({ col, dir: rnd() < 0.5 ? -1 : 1, left });
      }
    }

    for (const w of walkers) {
      if (spots.length >= count) break;
      if (free(w.col, row)) {
        put(w.col, row);
        // A thicker stretch: a second frame beside it, on the side it came from.
        if (wide && spots.length < count && rnd() < 0.22 && free(w.col - w.dir, row)) put(w.col - w.dir, row);
      }
      if (w.col + w.dir < 0 || w.col + w.dir >= cols) w.dir = w.dir === 1 ? -1 : 1;
      w.col += w.dir;
      w.left -= 1;
    }
    walkers = walkers.filter((w) => w.left > 0);
    row += 1;
  }
  return spots;
}

/** Column counts per breakpoint (matched by the page's CSS). */
export const FIELD_COLS = [10, 6, 4] as const;
