// Sound effects: short tones synthesized with the Web Audio API (no sound files), played when moving
// between tiles, pressing a category, opening a tile and closing the folder panel. Off unless turned
// on in the gallery's header; the choice is kept on this PC.

export type SoundKind = 'move' | 'select' | 'open' | 'back';

/** A tone: its notes (Hz) played one after another, each `length` seconds, `step` seconds apart. */
export interface Tone {
  notes: readonly number[];
  wave: OscillatorType;
  length: number;
  step: number;
  /** Peak loudness, 0 to 1 (kept low: these are accents, not music). */
  level: number;
}

export const TONES: Readonly<Record<SoundKind, Tone>> = {
  // A soft tick for each step.
  move: { notes: [1318.5], wave: 'sine', length: 0.05, step: 0, level: 0.035 },
  // Two rising notes for pressing a category.
  select: { notes: [784, 1174.7], wave: 'triangle', length: 0.09, step: 0.05, level: 0.05 },
  // A rising chord, broken, for opening.
  open: { notes: [523.3, 659.3, 1046.5], wave: 'triangle', length: 0.16, step: 0.045, level: 0.05 },
  // Two falling notes for going back.
  back: { notes: [880, 587.3], wave: 'triangle', length: 0.1, step: 0.055, level: 0.045 },
};

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const SOUND_KEY = 'gallery.sound';

/** The same kind of sound is not played again within this many milliseconds (a held arrow key). */
export const REPEAT_MS = 45;

/** True only when what is kept says on: no choice, or anything else, is off. */
export function parseSound(saved: string | null): boolean {
  return saved === 'on';
}

/** Whether sound effects are on for this PC (off without storage). */
export function readSound(): boolean {
  try {
    return parseSound(localStorage.getItem(SOUND_KEY));
  } catch {
    return false;
  }
}

/** Keeps the choice on this PC (for this page only, when storage is unavailable). */
export function saveSound(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
}

/** True when a sound last played at `last` (ms, or undefined) may play again at `now`. */
export function mayRepeat(last: number | undefined, now: number): boolean {
  return last === undefined || now - last >= REPEAT_MS || now < last;
}

/**
 * Plays the tones while on. The audio context is made on the first sound (after a press, so Chrome
 * lets it start); without Web Audio, or when it fails, the gallery is simply silent.
 */
export class SoundPlayer {
  on: boolean;
  private context: AudioContext | undefined;
  private readonly lastPlayed = new Map<SoundKind, number>();

  constructor(on: boolean) {
    this.on = on;
  }

  play(kind: SoundKind): void {
    if (!this.on || document.visibilityState === 'hidden') return;
    const now = performance.now();
    if (!mayRepeat(this.lastPlayed.get(kind), now)) return;
    this.lastPlayed.set(kind, now);
    try {
      this.context ??= new AudioContext();
      const context = this.context;
      if (context.state === 'suspended') void context.resume().catch(() => {});
      const tone = TONES[kind];
      const start = context.currentTime + 0.005;
      tone.notes.forEach((frequency, index) => {
        const at = start + index * tone.step;
        const oscillator = context.createOscillator();
        oscillator.type = tone.wave;
        oscillator.frequency.setValueAtTime(frequency, at);
        const gain = context.createGain();
        // A quick rise and a soft fall, so the note does not click.
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.linearRampToValueAtTime(tone.level, at + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + tone.length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + tone.length + 0.02);
      });
    } catch {
      // No sound is better than a broken page.
    }
  }
}
