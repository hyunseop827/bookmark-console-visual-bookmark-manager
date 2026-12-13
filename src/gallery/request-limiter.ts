// Lets at most a set number of requests run at once; the others wait their turn, first come first served.
// All of them can be stopped at once (076: previews turned off): the waiting ones never run, and the
// running ones are told by the signal each was given.

/** What a request stopped by cancel() ends with, so it can be told from one that failed. */
export class RequestCancelled extends Error {
  constructor() {
    super('Request cancelled');
    this.name = 'RequestCancelled';
  }
}

interface Waiting {
  go: () => void;
  stop: (error: RequestCancelled) => void;
}

export class RequestLimiter {
  private running = 0;
  private readonly waiting: Waiting[] = [];
  /** The signals of the requests running, aborted by cancel(). */
  private readonly controllers = new Set<AbortController>();
  /** Goes up with every cancel(): a request whose turn came before it but had not started yet does not start. */
  private generation = 0;

  constructor(private readonly max: number) {}

  /**
   * Runs `work` once fewer than `max` others run, and frees its place when it settles. `work` is given
   * a signal that cancel() aborts. A request cancelled before it started rejects with RequestCancelled
   * without running; one cancelled while it ran rejects with RequestCancelled too, even if it ended
   * well after all.
   */
  async run<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T> {
    const generation = this.generation;
    await this.turn();
    if (generation !== this.generation) {
      this.done();
      throw new RequestCancelled();
    }
    const controller = new AbortController();
    this.controllers.add(controller);
    try {
      const result = await work(controller.signal);
      if (controller.signal.aborted) throw new RequestCancelled();
      return result;
    } catch (error) {
      throw controller.signal.aborted ? new RequestCancelled() : error;
    } finally {
      this.controllers.delete(controller);
      this.done();
    }
  }

  /** Stops every request: the waiting ones never run, and the running ones' signals are aborted. */
  cancel(): void {
    this.generation += 1;
    for (const waiting of this.waiting.splice(0)) waiting.stop(new RequestCancelled());
    for (const controller of this.controllers) controller.abort();
  }

  private turn(): Promise<void> {
    if (this.running < this.max) {
      this.running += 1;
      return Promise.resolve();
    }
    return new Promise((go, stop) => this.waiting.push({ go, stop }));
  }

  /** The next waiting request takes the place that was freed. */
  private done(): void {
    const next = this.waiting.shift();
    if (next) next.go();
    else this.running -= 1;
  }
}
