/**
 * Photography: mixed photos and short videos, no categories.
 * Only filter is the format. Placeholders until the real selection is in.
 */

export interface Frame {
  code: string;
  format: 'digital' | 'analog';
  type: 'photo' | 'video';
  orientation: 'portrait' | 'landscape';
  /** Image path, or video path when type is 'video'. Empty = placeholder. */
  src?: string;
  poster?: string;
  /** Video length in seconds (videos are under 30 s). */
  seconds?: number;
  camera?: string;
  medium?: string; // lens for digital, film stock for analog
  place?: string;
  year?: number;
}

// Deterministic placeholder set so the layout is stable between builds.
let seed = 7;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

export const frames: Frame[] = Array.from({ length: 48 }, (_, i) => {
  const isVideo = i % 7 === 3;
  return {
    code: `JB.${String(i + 1).padStart(3, '0')}`,
    format: rnd() < 0.5 ? 'digital' : 'analog',
    type: isVideo ? 'video' : 'photo',
    orientation: rnd() < 0.55 ? 'portrait' : 'landscape',
    seconds: isVideo ? 8 + Math.floor(rnd() * 20) : undefined,
  };
});
