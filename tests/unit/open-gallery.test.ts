import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOAD_WAIT_MS, isGalleryUrl, openGallery } from '../../src/background/open-gallery';

const ORIGIN = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop';
const GALLERY_URL = `${ORIGIN}/gallery/index.html`;

function tabContext(tabId: number, windowId: number, documentUrl: string) {
  return { contextType: 'TAB', tabId, windowId, documentUrl };
}

type Listener = (...args: unknown[]) => void;

function eventMock() {
  const listeners = new Set<Listener>();
  return {
    listeners,
    addListener: vi.fn((listener: Listener) => listeners.add(listener)),
    removeListener: vi.fn((listener: Listener) => listeners.delete(listener)),
    fire: (...args: unknown[]) => [...listeners].forEach((listener) => listener(...args)),
  };
}

let chromeMock: {
  runtime: { getURL: ReturnType<typeof vi.fn>; getContexts: ReturnType<typeof vi.fn>; ContextType: { TAB: string } };
  tabs: {
    update: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
    onUpdated: ReturnType<typeof eventMock>;
    onRemoved: ReturnType<typeof eventMock>;
  };
  windows: { update: ReturnType<typeof vi.fn> };
};

beforeEach(() => {
  chromeMock = {
    runtime: {
      getURL: vi.fn((path: string) => `${ORIGIN}/${path}`),
      getContexts: vi.fn(async () => []),
      ContextType: { TAB: 'TAB' },
    },
    tabs: {
      update: vi.fn(async () => ({})),
      create: vi.fn(async () => ({ id: 11, status: 'loading' })),
      get: vi.fn(async () => ({ id: 11, status: 'complete' })),
      onUpdated: eventMock(),
      onRemoved: eventMock(),
    },
    windows: { update: vi.fn(async () => ({})) },
  };
  vi.stubGlobal('chrome', chromeMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Lets pending promise callbacks run. */
async function flush() {
  for (let i = 0; i < 10; i += 1) await Promise.resolve();
}

describe('isGalleryUrl', () => {
  it('matches the gallery page with or without query and hash', () => {
    expect(isGalleryUrl(GALLERY_URL, GALLERY_URL)).toBe(true);
    expect(isGalleryUrl(`${GALLERY_URL}?tag=hiphop#x`, GALLERY_URL)).toBe(true);
  });

  it('rejects other pages, other extensions, empty and invalid urls', () => {
    expect(isGalleryUrl(`${ORIGIN}/options.html`, GALLERY_URL)).toBe(false);
    expect(isGalleryUrl('chrome-extension://zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz/gallery/index.html', GALLERY_URL)).toBe(false);
    expect(isGalleryUrl('https://example.com/gallery/index.html', GALLERY_URL)).toBe(false);
    expect(isGalleryUrl(undefined, GALLERY_URL)).toBe(false);
    expect(isGalleryUrl('', GALLERY_URL)).toBe(false);
    expect(isGalleryUrl('not a url', GALLERY_URL)).toBe(false);
  });
});

describe('openGallery', () => {
  it('opens a new gallery tab when none is open', async () => {
    await openGallery();
    expect(chromeMock.runtime.getContexts).toHaveBeenCalledWith({ contextTypes: ['TAB'] });
    expect(chromeMock.tabs.create).toHaveBeenCalledWith({ url: GALLERY_URL });
    expect(chromeMock.tabs.update).not.toHaveBeenCalled();
  });

  it('focuses the existing gallery tab and its window instead of opening another', async () => {
    chromeMock.runtime.getContexts.mockResolvedValue([
      tabContext(3, 1, `${ORIGIN}/other.html`),
      tabContext(7, 2, `${GALLERY_URL}#tag`),
    ]);
    await openGallery();
    expect(chromeMock.tabs.update).toHaveBeenCalledWith(7, { active: true });
    expect(chromeMock.windows.update).toHaveBeenCalledWith(2, { focused: true });
    expect(chromeMock.tabs.create).not.toHaveBeenCalled();
  });

  it('focuses the first one when several gallery tabs are open', async () => {
    chromeMock.runtime.getContexts.mockResolvedValue([
      tabContext(4, 1, GALLERY_URL),
      tabContext(9, 5, GALLERY_URL),
    ]);
    await openGallery();
    expect(chromeMock.tabs.update).toHaveBeenCalledTimes(1);
    expect(chromeMock.tabs.update).toHaveBeenCalledWith(4, { active: true });
  });

  it('ignores contexts without a tab id', async () => {
    chromeMock.runtime.getContexts.mockResolvedValue([tabContext(-1, -1, GALLERY_URL)]);
    await openGallery();
    expect(chromeMock.tabs.update).not.toHaveBeenCalled();
    expect(chromeMock.tabs.create).toHaveBeenCalledWith({ url: GALLERY_URL });
  });

  it('opens a new tab when the found tab was closed before it could be focused', async () => {
    chromeMock.runtime.getContexts.mockResolvedValue([tabContext(7, 2, GALLERY_URL)]);
    chromeMock.tabs.update.mockRejectedValue(new Error('No tab with id: 7.'));
    await openGallery();
    expect(chromeMock.tabs.create).toHaveBeenCalledWith({ url: GALLERY_URL });
  });

  it('opens only one tab when two requests arrive at the same time', async () => {
    chromeMock.tabs.create.mockImplementation(async () => {
      chromeMock.runtime.getContexts.mockResolvedValue([tabContext(11, 1, GALLERY_URL)]);
      return { id: 11, status: 'complete' };
    });
    await Promise.all([openGallery(), openGallery()]);
    expect(chromeMock.tabs.create).toHaveBeenCalledTimes(1);
    expect(chromeMock.tabs.update).toHaveBeenCalledWith(11, { active: true });
  });

  it('holds later requests until the new tab has loaded', async () => {
    chromeMock.tabs.get.mockResolvedValue({ id: 11, status: 'loading' });
    const first = openGallery();
    const second = openGallery();
    await flush();
    expect(chromeMock.runtime.getContexts).toHaveBeenCalledTimes(1);

    chromeMock.runtime.getContexts.mockResolvedValue([tabContext(11, 1, GALLERY_URL)]);
    chromeMock.tabs.onUpdated.fire(99, { status: 'complete' });
    chromeMock.tabs.onUpdated.fire(11, { status: 'loading' });
    await flush();
    expect(chromeMock.runtime.getContexts).toHaveBeenCalledTimes(1);

    chromeMock.tabs.onUpdated.fire(11, { status: 'complete' });
    await Promise.all([first, second]);
    expect(chromeMock.tabs.create).toHaveBeenCalledTimes(1);
    expect(chromeMock.tabs.update).toHaveBeenCalledWith(11, { active: true });
    expect(chromeMock.tabs.onUpdated.listeners.size).toBe(0);
    expect(chromeMock.tabs.onRemoved.listeners.size).toBe(0);
  });

  it('stops waiting when the new tab is closed while loading', async () => {
    chromeMock.tabs.get.mockResolvedValue({ id: 11, status: 'loading' });
    const first = openGallery();
    await flush();
    chromeMock.tabs.onRemoved.fire(11);
    await first;
    expect(chromeMock.tabs.onUpdated.listeners.size).toBe(0);
  });

  it('stops waiting after LOAD_WAIT_MS when the tab never finishes loading', async () => {
    vi.useFakeTimers();
    chromeMock.tabs.get.mockResolvedValue({ id: 11, status: 'loading' });
    let done = false;
    const first = openGallery().then(() => {
      done = true;
    });
    await vi.advanceTimersByTimeAsync(LOAD_WAIT_MS - 1);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await first;
    expect(done).toBe(true);
  });

  it('keeps serving requests after one fails', async () => {
    chromeMock.runtime.getContexts.mockRejectedValueOnce(new Error('boom'));
    await expect(openGallery()).rejects.toThrow('boom');
    await openGallery();
    expect(chromeMock.tabs.create).toHaveBeenCalledTimes(1);
  });
});
