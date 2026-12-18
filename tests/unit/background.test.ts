import { afterEach, describe, expect, it, vi } from 'vitest';

describe('the service worker (background.ts)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('makes the right-click menus again at each start of Chrome, as on an install or update (079)', async () => {
    // Chrome's events, each keeping the listener the worker gives it, and its menus.
    const listeners = new Map<string, (...args: unknown[]) => void>();
    const event = (name: string) => ({ addListener: (listener: (...args: unknown[]) => void) => void listeners.set(name, listener) });
    const contextMenus = {
      removeAll: vi.fn((done: () => void) => done()),
      create: vi.fn((item: { id: string }) => void item),
      update: vi.fn(),
      onClicked: event('contextMenus.onClicked'),
    };
    vi.stubGlobal('chrome', {
      action: { onClicked: event('action.onClicked') },
      runtime: { onInstalled: event('runtime.onInstalled'), onStartup: event('runtime.onStartup') },
      contextMenus,
      commands: { onCommand: event('commands.onCommand') },
    });
    vi.resetModules();
    await import('../../src/background');
    expect(contextMenus.create).not.toHaveBeenCalled();
    const made = () => contextMenus.create.mock.calls.map(([item]) => item.id);

    // Chrome started again, maybe in another language: the menus are made in it.
    const onStartup = listeners.get('runtime.onStartup');
    expect(onStartup).toBeDefined();
    onStartup!();
    expect(contextMenus.removeAll).toHaveBeenCalledTimes(1);
    expect(made()).toEqual(['console', 'quick-add', 'capture-thumbnail', 'quick-add-action']);

    // An update: made again, and no welcome.
    listeners.get('runtime.onInstalled')!({ reason: 'update' });
    expect(contextMenus.removeAll).toHaveBeenCalledTimes(2);
    expect(made()).toHaveLength(8);
  });
});
