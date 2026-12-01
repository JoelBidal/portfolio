/**
 * Very subtle UI sounds, synthesized with Web Audio (no audio files).
 * On by default (Joel, Dec 1, 2026), but browsers only allow audio after the
 * visitor's first interaction, so nothing can play before that. Turning it off
 * is remembered per visitor.
 */

const STORAGE_KEY = 'sound';
let ctx: AudioContext | null = null;

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** Create and resume the audio context inside a user gesture, as browsers require. */
function unlock(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setSound(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the setting just won't persist */
  }
  document.dispatchEvent(new CustomEvent('sound-change', { detail: on }));
}

type Kind = 'tick' | 'soft' | 'shutter' | 'confirm';

const presets: Record<Kind, { freq: number; to: number; ms: number; gain: number; type: OscillatorType }> = {
  tick: { freq: 1800, to: 1200, ms: 35, gain: 0.025, type: 'sine' },
  soft: { freq: 520, to: 380, ms: 70, gain: 0.03, type: 'sine' },
  shutter: { freq: 2600, to: 900, ms: 45, gain: 0.02, type: 'triangle' },
  confirm: { freq: 660, to: 990, ms: 120, gain: 0.03, type: 'sine' },
};

export function play(kind: Kind = 'tick'): void {
  if (!isSoundOn()) return;
  const ctx = unlock();
  if (!ctx) return;
  try {
    const p = presets[kind];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, t);
    osc.frequency.exponentialRampToValueAtTime(p.to, t + p.ms / 1000);
    gain.gain.setValueAtTime(p.gain, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + p.ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + p.ms / 1000 + 0.02);
  } catch {
    /* audio not available */
  }
}

/** Any element with data-sound="tick|soft|shutter|confirm" plays on click. */
let bound = false;
export function bindSoundClicks(): void {
  if (bound) return;
  bound = true;
  // The first interaction unlocks audio, so the very first click can already sound.
  const first = () => {
    if (isSoundOn()) unlock();
  };
  document.addEventListener('pointerdown', first, { once: true, capture: true });
  document.addEventListener('keydown', first, { once: true, capture: true });
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-sound]');
    if (el) play((el.dataset.sound as Kind) || 'tick');
  });
}
