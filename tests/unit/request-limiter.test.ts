import { describe, expect, it } from 'vitest';
import { RequestCancelled, RequestLimiter } from '../../src/gallery/request-limiter';

/** Lets everything waiting on promises settled so far run on. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Work that runs until its signal aborts, then fails as fetch does. */
function untilAborted(signal: AbortSignal): Promise<never> {
  return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
}

describe('RequestLimiter', () => {
  it('runs at most `max` requests at once, the others in the order they came', async () => {
    const limiter = new RequestLimiter(2);
    const started: number[] = [];
    const ends: (() => void)[] = [];
    const runs = [0, 1, 2, 3].map((n) =>
      limiter.run(() => {
        started.push(n);
        return new Promise<number>((resolve) => (ends[n] = () => resolve(n)));
      }),
    );
    await settle();
    expect(started).toEqual([0, 1]);
    ends[1]!();
    await settle();
    expect(started).toEqual([0, 1, 2]);
    ends[0]!();
    await settle();
    expect(started).toEqual([0, 1, 2, 3]);
    ends[2]!();
    ends[3]!();
    expect(await Promise.all(runs)).toEqual([0, 1, 2, 3]);
  });

  it('cancel() ends the waiting requests without running them, and aborts the running ones (076)', async () => {
    const limiter = new RequestLimiter(2);
    const started: number[] = [];
    const signals: AbortSignal[] = [];
    const runs = [0, 1, 2, 3].map((n) =>
      limiter.run((signal) => {
        started.push(n);
        signals.push(signal);
        return untilAborted(signal);
      }),
    );
    await settle();
    limiter.cancel();
    const results = await Promise.allSettled(runs);
    expect(results.map((result) => result.status === 'rejected' && result.reason instanceof RequestCancelled)).toEqual([true, true, true, true]);
    expect(started).toEqual([0, 1]);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
  });

  it('counts a request that ends well after cancel() as cancelled, and one failing on its own as failed (076)', async () => {
    const limiter = new RequestLimiter(2);
    let end!: () => void;
    const late = limiter.run(() => new Promise<string>((resolve) => (end = () => resolve('late'))));
    const failing = limiter.run(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(failing).rejects.toBeInstanceOf(TypeError);
    limiter.cancel();
    end();
    await expect(late).rejects.toBeInstanceOf(RequestCancelled);
  });

  it('does not start a request whose place came before cancel() but which had not started yet (076)', async () => {
    const limiter = new RequestLimiter(1);
    let ran = false;
    const run = limiter.run(async () => {
      ran = true;
    });
    limiter.cancel();
    await expect(run).rejects.toBeInstanceOf(RequestCancelled);
    expect(ran).toBe(false);
    expect(await limiter.run(async () => 'next')).toBe('next');
  });

  it('frees the places of the requests stopped: those asked for after cancel() run, in turn (076)', async () => {
    const limiter = new RequestLimiter(1);
    const held = limiter.run((signal) => untilAborted(signal));
    const waiting = limiter.run(async () => 'never');
    await settle();
    limiter.cancel();
    // Asked for before the one stopped has ended: it waits for its place.
    const after = limiter.run(async () => 'after');
    await expect(held).rejects.toBeInstanceOf(RequestCancelled);
    await expect(waiting).rejects.toBeInstanceOf(RequestCancelled);
    expect(await after).toBe('after');
    expect(await Promise.all([limiter.run(async () => 1), limiter.run(async () => 2)])).toEqual([1, 2]);
  });
});
