// Which tiles are on the screen or about to come onto it (076), so the pictures fetched from the web
// (web previews, playlist thumbnails) are asked for only for them, as they come near, and not for every
// bookmark at once; and where a picture fetched goes (the cards and papers showing its bookmark), found
// by name rather than by going through every tile of the page. Elements are watched from when they are
// put in the page (drawn again, a folder window opened) until they are taken out of it.

/** How far above and below the screen (or a folder window's list) a tile counts as about to show: a screen's height. */
export const NEAR_MARGIN = '100% 0px';

export interface PreviewWatchOptions {
  /** The elements watched coming near: tiles, and papers outside a tile (the dock's picture of a folder). */
  watch: string;
  /** The elements a picture fetched goes on, found by name: cards and papers. */
  shows: string;
  /** The names an element of `shows` is found by (its URL key, its playlist), from when it is put in the page. */
  names: (element: HTMLElement) => readonly string[];
  /** The list an element of `watch` scrolls in, when it is not the page (a folder window's). */
  scroller: (element: HTMLElement) => HTMLElement | null;
  /** An element of `watch` came on or near the screen (or its list's view). */
  cameNear: (element: HTMLElement) => void;
}

export interface PreviewWatch {
  /** The elements of `watch` on or near the screen now. */
  near: () => HTMLElement[];
  /** The elements of `shows` in the page found by `name`. */
  named: (name: string) => HTMLElement[];
}

/** `node` and the elements under it that match `selector`. */
function matching(node: Node, selector: string): HTMLElement[] {
  if (!(node instanceof HTMLElement)) return [];
  const found = [...node.querySelectorAll<HTMLElement>(selector)];
  return node.matches(selector) ? [node, ...found] : found;
}

/** Watches the elements put in `root` (and those in it already) as `options` says. */
export function watchPreviews(root: HTMLElement, options: PreviewWatchOptions): PreviewWatch {
  /** An observer for each list watched in (null: the page), dropped with its list. */
  const observers = new Map<HTMLElement | null, IntersectionObserver>();
  /** Each element of `watch` watched, and the observer watching it. */
  const watched = new Map<HTMLElement, IntersectionObserver>();
  const nearNow = new Set<HTMLElement>();
  /** Each element of `shows` in the page with its names, and the elements by name. */
  const namesOf = new Map<HTMLElement, readonly string[]>();
  const byName = new Map<string, Set<HTMLElement>>();

  const seen = (entries: IntersectionObserverEntry[]) => {
    for (const { target, isIntersecting } of entries) {
      const element = target as HTMLElement;
      if (!watched.has(element)) continue;
      if (!isIntersecting) {
        nearNow.delete(element);
        continue;
      }
      nearNow.add(element);
      options.cameNear(element);
    }
  };
  const observerOf = (scroller: HTMLElement | null) => {
    let observer = observers.get(scroller);
    if (!observer) {
      observer = new IntersectionObserver(seen, { root: scroller, rootMargin: NEAR_MARGIN });
      observers.set(scroller, observer);
    }
    return observer;
  };

  const watch = (element: HTMLElement) => {
    const observer = observerOf(options.scroller(element));
    const before = watched.get(element);
    if (before === observer) return;
    // Moved into another list: watched there from now on.
    before?.unobserve(element);
    nearNow.delete(element);
    watched.set(element, observer);
    observer.observe(element);
  };
  const unwatch = (element: HTMLElement) => {
    watched.get(element)?.unobserve(element);
    watched.delete(element);
    nearNow.delete(element);
  };
  const index = (element: HTMLElement) => {
    if (namesOf.has(element)) return;
    const names = options.names(element);
    namesOf.set(element, names);
    for (const name of names) {
      let shown = byName.get(name);
      if (!shown) byName.set(name, (shown = new Set()));
      shown.add(element);
    }
  };
  const unindex = (element: HTMLElement) => {
    for (const name of namesOf.get(element) ?? []) {
      const shown = byName.get(name);
      shown?.delete(element);
      if (shown?.size === 0) byName.delete(name);
    }
    namesOf.delete(element);
  };

  const follow = (records: MutationRecord[]) => {
    for (const record of records) {
      // Taken out for good (one moved elsewhere is in the page, and among the nodes added).
      for (const node of record.removedNodes) {
        if (node.isConnected) continue;
        for (const element of matching(node, options.watch)) unwatch(element);
        for (const element of matching(node, options.shows)) unindex(element);
      }
      // Put in (and not taken out again since).
      for (const node of record.addedNodes) {
        if (!node.isConnected) continue;
        // Moved within its list (the search's order puts every tile again): watched and indexed already,
        // with what is under it, which changes only by changes of its own.
        const before = node instanceof HTMLElement ? watched.get(node) : undefined;
        if (before !== undefined && before === observers.get(options.scroller(node as HTMLElement))) continue;
        for (const element of matching(node, options.watch)) watch(element);
        for (const element of matching(node, options.shows)) index(element);
      }
    }
    // The lists gone with their windows.
    for (const [scroller, observer] of observers) {
      if (scroller === null || scroller.isConnected) continue;
      observer.disconnect();
      observers.delete(scroller);
    }
  };
  const mutations = new MutationObserver(follow);
  mutations.observe(root, { childList: true, subtree: true });
  for (const element of matching(root, options.watch)) watch(element);
  for (const element of matching(root, options.shows)) index(element);
  /** The changes not followed yet (the observer tells of them after the code that made them), followed now. */
  const catchUp = () => follow(mutations.takeRecords());

  return {
    near: () => {
      catchUp();
      return [...nearNow].filter((element) => element.isConnected);
    },
    named: (name) => {
      catchUp();
      return [...(byName.get(name) ?? [])].filter((element) => element.isConnected);
    },
  };
}
