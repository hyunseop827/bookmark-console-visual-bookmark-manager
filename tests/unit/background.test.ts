import { afterEach, describe, expect, it, vi } from 'vitest';

describe('the service worker (background.ts)', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Starts the worker with Chrome's events, each keeping the listener the worker gives it, its menus and storage. */
  const start = async (stored: Record<string, unknown> = {}) => {
    const listeners = new Map<string, (...args: unknown[]) => void>();
    const event = (name: string) => ({ addListener: (listener: (...args: unknown[]) => void) => void listeners.set(name, listener) });
    const contextMenus = {
      removeAll: vi.fn((done: () => void) => done()),
      create: vi.fn((item: { id: string }) => void item),
      update: vi.fn(),
      onClicked: event('contextMenus.onClicked'),
    };
    const local = {
      get: vi.fn(async (key: string) => (key in stored ? { [key]: stored[key] } : {})),
      set: vi.fn(async (entry: Record<string, unknown>) => void Object.assign(stored, entry)),
    };
    const tabs = { create: vi.fn(async () => ({})) };
    vi.stubGlobal('chrome', {
      action: { onClicked: event('action.onClicked') },
      runtime: { onInstalled: event('runtime.onInstalled'), onStartup: event('runtime.onStartup'), getManifest: () => ({ version: '0.2.0' }), getURL: (path: string) => path },
      tabs,
      contextMenus,
      commands: { onCommand: event('commands.onCommand') },
      bookmarks: { onMoved: event('bookmarks.onMoved') },
      storage: { local },
    });
    vi.resetModules();
    await import('../../src/background');
    return { listeners, contextMenus, local, tabs };
  };

  it('makes the right-click menus again at each start of Chrome, as on an install or update (079)', async () => {
    const { listeners, contextMenus } = await start();
    expect(contextMenus.create).not.toHaveBeenCalled();
    const made = () => contextMenus.create.mock.calls.map(([item]) => item.id);

    // Chrome started again, maybe in another language: the menus are made in it.
    const onStartup = listeners.get('runtime.onStartup');
    expect(onStartup).toBeDefined();
    onStartup!();
    expect(contextMenus.removeAll).toHaveBeenCalledTimes(1);
    expect(made()).toEqual(['console', 'quick-add', 'capture-thumbnail', 'quick-add-action']);

    // An update: made again, and no welcome.
    listeners.get('runtime.onInstalled')!({ reason: 'update', previousVersion: '0.2.0' });
    expect(contextMenus.removeAll).toHaveBeenCalledTimes(2);
    expect(made()).toHaveLength(8);
  });

  it('opens the welcome on a first install only; a new version leaves its number for the gallery to say (080)', async () => {
    const stored: Record<string, unknown> = {};
    const { listeners, tabs } = await start(stored);
    const onInstalled = listeners.get('runtime.onInstalled')!;
    // Chrome itself updated, and the same version loaded again (a developer's reload): nothing.
    onInstalled({ reason: 'chrome_update' });
    onInstalled({ reason: 'update', previousVersion: '0.2.0' });
    onInstalled({ reason: 'install' });
    expect(tabs.create).toHaveBeenCalledTimes(1);
    expect(tabs.create).toHaveBeenCalledWith({ url: 'gallery/index.html#welcome' });
    expect(stored).toEqual({});
    onInstalled({ reason: 'update', previousVersion: '0.1.0' });
    await vi.waitFor(() => expect(stored).toEqual({ updatedTo: '0.2.0' }));
    expect(tabs.create).toHaveBeenCalledTimes(1);
  });

  it('keeps the folder chosen in the small window for the next quick add once Chrome says the bookmark is there (079)', async () => {
    const stored: Record<string, unknown> = { quickAddFolder: '20', quickAddChoice: { id: '7', folderId: '21', at: Date.now() } };
    const { listeners, local } = await start(stored);
    const onMoved = listeners.get('bookmarks.onMoved')!;
    // Another bookmark moved there, or this one elsewhere (by the gallery, another PC): not chosen so.
    onMoved('8', { parentId: '21', oldParentId: '1', index: 0, oldIndex: 0 });
    onMoved('7', { parentId: '22', oldParentId: '1', index: 0, oldIndex: 0 });
    await vi.waitFor(() => expect(local.get).toHaveBeenCalledTimes(2));
    expect(local.set).not.toHaveBeenCalled();
    onMoved('7', { parentId: '21', oldParentId: '22', index: 0, oldIndex: 0 });
    await vi.waitFor(() => expect(stored.quickAddFolder).toBe('21'));
  });
});
