import { afterEach, describe, expect, it, vi } from 'vitest';
import { REPEAT_MS, SoundPlayer, TONES, mayRepeat, parseSound } from '../../src/gallery/sound';

describe('parseSound', () => {
  it('is on only for what says on: nothing kept, or anything else, is off', () => {
    expect(parseSound('on')).toBe(true);
    for (const value of [null, '', 'off', 'On', 'true', '1']) expect(parseSound(value)).toBe(false);
  });
});

describe('mayRepeat', () => {
  it('lets a sound play the first time, and again only after the repeat gap', () => {
    expect(mayRepeat(undefined, 0)).toBe(true);
    expect(mayRepeat(1000, 1000 + REPEAT_MS - 1)).toBe(false);
    expect(mayRepeat(1000, 1000 + REPEAT_MS)).toBe(true);
    // A clock that went back does not silence the sounds.
    expect(mayRepeat(1000, 10)).toBe(true);
  });
});

describe('TONES', () => {
  it('are short, quiet and audible', () => {
    for (const tone of Object.values(TONES)) {
      expect(tone.notes.length).toBeGreaterThan(0);
      expect(tone.level).toBeGreaterThan(0);
      expect(tone.level).toBeLessThanOrEqual(0.1);
      expect(tone.length + tone.step * (tone.notes.length - 1)).toBeLessThan(0.5);
      for (const note of tone.notes) expect(note).toBeGreaterThanOrEqual(200), expect(note).toBeLessThanOrEqual(4000);
    }
  });
});

/** A stand-in for Web Audio that records the notes started. */
function fakeAudio() {
  const notes: number[] = [];
  let contexts = 0;
  const param = () => ({ setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  class FakeContext {
    state = 'running';
    currentTime = 0;
    destination = {};
    constructor() {
      contexts += 1;
    }
    resume() {
      return Promise.resolve();
    }
    createOscillator() {
      const frequency = { setValueAtTime: (value: number) => notes.push(value) };
      return { type: '', frequency, connect: (next: unknown) => next, start: vi.fn(), stop: vi.fn() };
    }
    createGain() {
      return { gain: param(), connect: (next: unknown) => next };
    }
  }
  return { FakeContext, notes, contexts: () => contexts };
}

describe('SoundPlayer', () => {
  let clock = 0;
  afterEach(() => vi.unstubAllGlobals());

  function stub(visibility = 'visible') {
    const audio = fakeAudio();
    vi.stubGlobal('AudioContext', audio.FakeContext);
    vi.stubGlobal('document', { visibilityState: visibility });
    vi.stubGlobal('performance', { now: () => clock });
    return audio;
  }

  it('plays nothing, and makes no audio context, while off', () => {
    const audio = stub();
    new SoundPlayer(false).play('open');
    expect(audio.notes).toEqual([]);
    expect(audio.contexts()).toBe(0);
  });

  it('plays the notes of each sound while on, with one audio context', () => {
    const audio = stub();
    const player = new SoundPlayer(true);
    player.play('open');
    clock += 1000;
    player.play('back');
    expect(audio.notes).toEqual([...TONES.open.notes, ...TONES.back.notes]);
    expect(audio.contexts()).toBe(1);
  });

  it('does not repeat the same sound within the gap, but plays another kind', () => {
    const audio = stub();
    const player = new SoundPlayer(true);
    clock = 5000;
    player.play('move');
    player.play('move');
    player.play('select');
    expect(audio.notes).toEqual([...TONES.move.notes, ...TONES.select.notes]);
  });

  it('is silent while the page is hidden', () => {
    const audio = stub('hidden');
    new SoundPlayer(true).play('move');
    expect(audio.notes).toEqual([]);
  });

  it('stays silent, without throwing, when Web Audio fails', () => {
    stub();
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          throw new Error('no audio');
        }
      },
    );
    expect(() => new SoundPlayer(true).play('open')).not.toThrow();
  });
});
