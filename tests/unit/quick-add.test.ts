import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findPageBookmark, pageBookmark } from '../../src/background/capture';
import { onMenuClicked, registerMenus } from '../../src/background/menus';
import { WINDOW_HEIGHT, WINDOW_WIDTH, bookmarkTitle, defaultFolder, keepChosenFolder, quickAdd, quickAddPage, windowPlace } from '../../src/background/quick-add';

type Node = chrome.bookmarks.BookmarkTreeNode;

const ORIGIN = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop';

const node = (id: string, title: string, parentId?: string, children?: Node[], url?: string): Node =>
  ({ id, title, parentId, children, url, syncing: false }) as Node;

/** 북마크바 (1) with 음악 (4) and a bookmark of https://a.example/page (10); 기타 북마크 (2). */
function treeOf(): Node[] {
  const page = node('10', 'Page', '1', undefined, 'https://a.example/page');
  const music = node('4', '음악', '1', []);
  const bar = node('1', '북마크바', '0', [music, page]);
  const other = node('2', '기타 북마크', '0', []);
  return [node('0', '', undefined, [bar, other])];
}

describe('quick add helpers', () => {
  it('names a new bookmark by the tab’s title, else its address', () => {
    expect(bookmarkTitle('  New page ', 'https://a.example/')).toBe('New page');
    expect(bookmarkTitle('', 'https://a.example/')).toBe('https://a.example/');
    expect(bookmarkTitle('​ ', 'https://a.example/')).toBe('https://a.example/');
    expect(bookmarkTitle(undefined, 'https://a.example/')).toBe('https://a.example/');
  });

  it('puts new bookmarks in the folder chosen last while it is one, else in the bookmark bar', () => {
    const tree = treeOf();
    expect(defaultFolder(tree, '4')).toBe('4');
    expect(defaultFolder(tree, '2')).toBe('2');
    // Gone, a bookmark, the root, or nothing kept.
    for (const kept of ['99', '10', '0', '', undefined, 4, null]) expect(defaultFolder(tree, kept)).toBe('1');
  });

  it('asks for the small window with the bookmark’s id, whether it was made now, and whether it is a window of its own', () => {
    expect(quickAddPage('5', true)).toBe('gallery/quick-add.html?id=5&new=1');
    expect(quickAddPage('5', false)).toBe('gallery/quick-add.html?id=5');
    expect(quickAddPage('a b', false, true)).toBe('gallery/quick-add.html?id=a%20b&window=1');
  });

  it('opens a window of its own at the top right of the window asked from', () => {
    expect(windowPlace({ left: 100, top: 50, width: 1200 })).toEqual({ left: 100 + 1200 - WINDOW_WIDTH - 16, top: 130 });
    // Never left of that window.
    expect(windowPlace({ left: 0, top: 0, width: 300 })).toEqual({ left: 0, top: 80 });
    expect(windowPlace({ left: 500, top: 0, width: 300 })).toEqual({ left: 500, top: 80 });
    // On a screen left of (or above) the main one, places are below 0: it stays on that screen, not at the main one's edge.
    expect(windowPlace({ left: -1920, top: 0, width: 1920 })).toEqual({ left: -WINDOW_WIDTH - 16, top: 80 });
    expect(windowPlace({ left: -1000, top: -900, width: 300 })).toEqual({ left: -1000, top: -820 });
    expect(windowPlace({})).toBeUndefined();
  });

  it('finds the bookmark of the same page: the same address once normalized (normalizeUrl)', () => {
    const bookmarks = [
      { id: '1', url: 'https://b.example/' },
      { id: '2', url: 'https://www.a.example/page?utm_source=x#top' },
      { id: '3', url: 'https://a.example/page' },
    ];
    expect(pageBookmark(bookmarks, 'https://a.example/page')?.id).toBe('2');
    expect(pageBookmark(bookmarks, 'http://a.example/page')).toBeUndefined();
    expect(pageBookmark(bookmarks, 'https://a.example/other')).toBeUndefined();
  });

  it('finds the account’s bookmark of a page that this device has one of too, on its own (080)', async () => {
    const page = (id: string, parentId: string, url: string, syncing: boolean) => ({ id, parentId, title: id, url, syncing });
    const bar = (id: string, syncing: boolean, child: object) => ({ id, parentId: '0', title: '북마크바', folderType: 'bookmarks-bar', syncing, children: [child] });
    const search = vi.fn(async () => [page('11', '1', 'https://a.example/', false), page('51', '5', 'https://a.example/', true)]);
    vi.stubGlobal('chrome', {
      bookmarks: {
        search,
        getTree: async () => [
          { id: '0', title: '', children: [bar('1', false, page('11', '1', 'https://www.a.example/', false)), bar('5', true, page('51', '5', 'https://a.example/#top', true))] },
        ],
      },
    });
    expect((await findPageBookmark('https://a.example/'))?.id).toBe('51');
    // Neither at that very address, but the same page.
    search.mockResolvedValue([]);
    expect((await findPageBookmark('https://a.example/'))?.id).toBe('51');
    vi.unstubAllGlobals();
  });
});

describe('keepChosenFolder (079)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the folder the small window last chose for the bookmark, once it is there within a minute, and nothing else', async () => {
    const stored: Record<string, unknown> = {};
    vi.stubGlobal('chrome', {
      storage: {
        local: {
          get: vi.fn(async (key: string) => (key in stored ? { [key]: stored[key] } : {})),
          set: vi.fn(async (entry: Record<string, unknown>) => void Object.assign(stored, entry)),
        },
      },
    });
    const at = 1_800_000_000_000;
    // Nothing chosen; another folder or bookmark than the one chosen; a minute on or later; a choice not
    // as the window writes it.
    await keepChosenFolder('7', '21', at);
    stored.quickAddChoice = { id: '7', folderId: '21', at };
    await keepChosenFolder('7', '20', at);
    await keepChosenFolder('8', '21', at);
    await keepChosenFolder('7', '21', at + 60_000);
    await keepChosenFolder('7', '21', at + 86_400_000);
    for (const choice of [null, 'x', 7, [], { id: 7, folderId: 21, at }, { id: '7', at }, { id: '7', folderId: '21' }, { id: '7', folderId: '21', at: String(at) }]) {
      stored.quickAddChoice = choice;
      await keepChosenFolder('7', '21', at);
    }
    expect(stored.quickAddFolder).toBeUndefined();
    stored.quickAddChoice = { id: '7', folderId: '21', at };
    await keepChosenFolder('7', '21', at + 59_999);
    expect(stored.quickAddFolder).toBe('21');
  });
});

describe('quickAdd', () => {
  /** The bookmarks Chrome has, made by create, and every call that matters, in order. */
  let tree: Node[];
  let log: string[];
  let kept: unknown;
  let contexts: { contextType: string; tabId: number; windowId: number; documentUrl: string }[];
  let next: number;
  const all = (): Node[] => {
    const found: Node[] = [];
    const walk = (entry: Node) => {
      found.push(entry);
      for (const child of entry.children ?? []) walk(child);
    };
    tree.forEach(walk);
    return found;
  };
  let chromeMock: {
    bookmarks: { search: ReturnType<typeof vi.fn>; getTree: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
    storage: { local: { get: ReturnType<typeof vi.fn> } };
    action: Record<string, ReturnType<typeof vi.fn>>;
    runtime: { getURL: (path: string) => string; getContexts: ReturnType<typeof vi.fn>; ContextType: { TAB: string }; lastError?: { message: string } };
    tabs: { update: ReturnType<typeof vi.fn> };
    windows: { get: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    contextMenus: { removeAll: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    tree = treeOf();
    log = [];
    kept = undefined;
    contexts = [];
    next = 100;
    chromeMock = {
      bookmarks: {
        search: vi.fn(async ({ url }: { url: string }) => all().filter((entry) => entry.url === url)),
        getTree: vi.fn(async () => tree),
        create: vi.fn(async ({ parentId, title, url }: { parentId?: string; title: string; url: string }) => {
          const made = node(String(next++), title, parentId, undefined, url);
          all()
            .find((entry) => entry.id === parentId)!
            .children!.push(made);
          log.push(`create:${parentId}`);
          return made;
        }),
      },
      storage: { local: { get: vi.fn(async (key: string) => ({ [key]: kept })) } },
      action: {
        setBadgeBackgroundColor: vi.fn(async () => {}),
        setBadgeText: vi.fn(async ({ text }: { text: string }) => void log.push(`badge:${text}`)),
        setTitle: vi.fn(async ({ title }: { title: string }) => void log.push(`title:${title}`)),
        setPopup: vi.fn(async ({ popup }: { popup: string }) => void log.push(`setPopup:${popup}`)),
      },
      runtime: {
        getURL: (path: string) => `${ORIGIN}/${path}`,
        getContexts: vi.fn(async () => contexts),
        ContextType: { TAB: 'TAB' },
      },
      tabs: { update: vi.fn(async (tabId: number, { url }: { url: string }) => void log.push(`tabs.update:${tabId}:${url}`)) },
      windows: {
        get: vi.fn(async (id: number) => ({ id, left: 100, top: 50, width: 1200, height: 800 })),
        create: vi.fn(async () => ({ id: 77 })),
        update: vi.fn(async (id: number) => void log.push(`windows.update:${id}`)),
      },
      contextMenus: { removeAll: vi.fn((done: () => void) => done()), create: vi.fn(), update: vi.fn() },
    };
    vi.stubGlobal('chrome', chromeMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const tab = (url: string, title = 'New') => ({ id: 3, windowId: 9, url, title });
  const popupOpened = () => {
    const open = vi.fn(async (windowId: number) => void log.push(`open:${windowId}`));
    return open;
  };

  it('leaves a page that is not a web page alone, and the button says why', async () => {
    const open = popupOpened();
    expect(await quickAdd(tab('chrome://settings/'), open)).toEqual({ ok: false, reason: '웹 페이지만 북마크할 수 있습니다.' });
    expect(chromeMock.bookmarks.create).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(log).toEqual(['badge:!', 'title:웹 페이지만 북마크할 수 있습니다.']);
  });

  it('says the address could not be read for a tab given without it (no activeTab grant), not that it is no web page', async () => {
    const open = popupOpened();
    const reason = '이 탭의 주소를 읽지 못해 북마크하지 않았습니다. 페이지를 우클릭해 북마크해 주세요.';
    expect(await quickAdd({ id: 3, windowId: 9, title: 'A page' }, open)).toEqual({ ok: false, reason });
    expect(chromeMock.bookmarks.create).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(log).toEqual(['badge:!', `title:${reason}`]);
  });

  it('bookmarks a new page at the end of the folder chosen last, named by its title, then opens the popup for it', async () => {
    kept = '4';
    const open = popupOpened();
    const result = await quickAdd(tab('https://new.example/x', '  New page '), open);
    expect(result).toEqual({ ok: true, id: '100', created: true, shown: 'popup' });
    expect(chromeMock.bookmarks.create).toHaveBeenCalledWith({ parentId: '4', title: 'New page', url: 'https://new.example/x' });
    // The popup's page is set for the tab while it opens, then the button opens the gallery again.
    expect(log).toEqual([
      'create:4',
      'badge:✓',
      'title:북마크했습니다',
      'setPopup:gallery/quick-add.html?id=100&new=1',
      'open:9',
      'setPopup:',
    ]);
    expect(chromeMock.windows.create).not.toHaveBeenCalled();
  });

  it('shows the bookmark a page has already (the same page) instead of making another', async () => {
    const result = await quickAdd(tab('https://www.a.example/page?utm_source=x#top'), popupOpened());
    expect(result).toEqual({ ok: true, id: '10', created: false, shown: 'popup' });
    expect(chromeMock.bookmarks.create).not.toHaveBeenCalled();
    expect(log).toEqual(['badge:✓', 'title:이미 북마크한 페이지입니다', 'setPopup:gallery/quick-add.html?id=10', 'open:9', 'setPopup:']);
  });

  it('opens a small window of its own where the popup cannot open, and uses the one open after that', async () => {
    const cannot = vi.fn(async () => {
      throw new Error('This API is only available for policy installed extensions.');
    });
    expect(await quickAdd(tab('https://new.example/x'), cannot)).toEqual({ ok: true, id: '100', created: true, shown: 'window' });
    expect(chromeMock.windows.create).toHaveBeenCalledWith({
      url: `${ORIGIN}/gallery/quick-add.html?id=100&new=1&window=1`,
      type: 'popup',
      focused: true,
      width: WINDOW_WIDTH,
      height: WINDOW_HEIGHT,
      left: 100 + 1200 - WINDOW_WIDTH - 16,
      top: 130,
    });
    expect(log.filter((entry) => entry.startsWith('setPopup'))).toEqual(['setPopup:gallery/quick-add.html?id=100&new=1', 'setPopup:']);

    // Open now (as runtime.getContexts finds it): it shows the next bookmark, in front; no popup is tried.
    contexts = [{ contextType: 'TAB', tabId: 41, windowId: 77, documentUrl: `${ORIGIN}/gallery/quick-add.html?id=100&new=1&window=1` }];
    log = [];
    expect(await quickAdd(tab('https://a.example/page'), cannot)).toEqual({ ok: true, id: '10', created: false, shown: 'window' });
    expect(log).toEqual(['badge:✓', 'title:이미 북마크한 페이지입니다', `tabs.update:41:${ORIGIN}/gallery/quick-add.html?id=10&window=1`, 'windows.update:77']);
    expect(chromeMock.windows.create).toHaveBeenCalledTimes(1);
    expect(cannot).toHaveBeenCalledTimes(1);
  });

  it('opens Chrome’s popup with action.openPopup where it has one (127 on), else a window of its own', async () => {
    // Before Chrome 127 (or where the API is missing): no openPopup at all.
    expect(await quickAdd(tab('https://new.example/x'))).toEqual({ ok: true, id: '100', created: true, shown: 'window' });
    expect(chromeMock.windows.create).toHaveBeenCalledTimes(1);
    const openPopup = vi.fn(async () => {});
    chromeMock.action.openPopup = openPopup;
    contexts = [];
    expect(await quickAdd(tab('https://other.example/'))).toEqual({ ok: true, id: '101', created: true, shown: 'popup' });
    expect(openPopup).toHaveBeenCalledWith({ windowId: 9 });
    expect(chromeMock.windows.create).toHaveBeenCalledTimes(1);
    // Refused (an extension not installed by policy before 127, no window to open in): a window of its own.
    openPopup.mockRejectedValueOnce(new Error('Could not find an active browser window.'));
    expect(await quickAdd(tab('https://third.example/'))).toEqual({ ok: true, id: '102', created: true, shown: 'window' });
    expect(chromeMock.windows.create).toHaveBeenCalledTimes(2);
  });

  it('opens the window where Chrome puts it when the top right is mostly off the screen', async () => {
    chromeMock.windows.create.mockRejectedValueOnce(new Error('Invalid value for bounds. Bounds must be at least 50% within visible screen space.'));
    const cannot = vi.fn(async () => {
      throw new Error('no popup');
    });
    expect(await quickAdd(tab('https://new.example/x'), cannot)).toEqual({ ok: true, id: '100', created: true, shown: 'window' });
    const url = `${ORIGIN}/gallery/quick-add.html?id=100&new=1&window=1`;
    expect(chromeMock.windows.create.mock.calls.map(([details]) => details)).toEqual([
      { url, type: 'popup', focused: true, width: WINDOW_WIDTH, height: WINDOW_HEIGHT, left: 100 + 1200 - WINDOW_WIDTH - 16, top: 130 },
      { url, type: 'popup', focused: true, width: WINDOW_WIDTH, height: WINDOW_HEIGHT },
    ]);
    // When no window opens at all, the bookmark stays: the result says nothing showed.
    chromeMock.windows.create.mockRejectedValue(new Error('no window'));
    expect(await quickAdd(tab('https://other.example/'), cannot)).toEqual({ ok: true, id: '101', created: true, shown: 'none' });
  });

  it('makes one bookmark for a page asked for twice at once', async () => {
    const [first, second] = await Promise.all([quickAdd(tab('https://new.example/x'), popupOpened()), quickAdd(tab('https://new.example/x'), popupOpened())]);
    expect(first).toMatchObject({ ok: true, id: '100', created: true });
    expect(second).toMatchObject({ ok: true, id: '100', created: false });
    expect(chromeMock.bookmarks.create).toHaveBeenCalledTimes(1);
  });

  it('says why when the bookmark cannot be made, and opens nothing', async () => {
    chromeMock.bookmarks.create.mockRejectedValueOnce(new Error('boom'));
    const open = popupOpened();
    expect(await quickAdd(tab('https://new.example/x'), open)).toEqual({ ok: false, reason: '북마크하지 못했습니다: boom' });
    expect(log).toEqual(['badge:!', 'title:북마크하지 못했습니다: boom']);
    expect(open).not.toHaveBeenCalled();
  });

  it('makes the app’s menu with 북마크 추가… and the capture under it on web pages (북마크 추가… with text chosen and on media too), and an item on the toolbar button', () => {
    registerMenus();
    expect(chromeMock.contextMenus.removeAll).toHaveBeenCalledTimes(1);
    const web = ['http://*/*', 'https://*/*'];
    expect(chromeMock.contextMenus.create.mock.calls.map(([item]) => item)).toEqual([
      // The page, and with text chosen, on a picture, a video or a sound too; no `link` or `editable`.
      { id: 'console', title: '북마크 콘솔', contexts: ['page', 'selection', 'image', 'video', 'audio'], documentUrlPatterns: web },
      { id: 'quick-add', parentId: 'console', title: '북마크 추가…', contexts: ['page', 'selection', 'image', 'video', 'audio'], documentUrlPatterns: web },
      // The view as the thumbnail: on the page itself only, as before.
      { id: 'capture-thumbnail', parentId: 'console', title: '이 화면을 북마크 썸네일로 쓰기', contexts: ['page'], documentUrlPatterns: web },
      { id: 'quick-add-action', title: '이 페이지 북마크 추가…', contexts: ['action'] },
    ]);
  });

  it('ends with the items as made now when Chrome brings back the ones it kept, or they are made twice in one start (079)', () => {
    // Chrome's rules, small: it refuses to make an item of an id it has (lastError), update changes
    // what it is given, and the callbacks come when Chrome has done what was asked.
    const items = new Map<string, object>();
    const later: (() => void)[] = [];
    const answer = (error: string | undefined, done: () => void) => {
      chromeMock.runtime.lastError = error === undefined ? undefined : { message: error };
      done();
      chromeMock.runtime.lastError = undefined;
    };
    let keptComeBack = true;
    chromeMock.contextMenus.removeAll.mockImplementation((done: () => void) => {
      items.clear();
      later.push(() => {
        // The items Chrome kept, in the words of its language before a restart, back from its storage.
        if (keptComeBack) for (const id of ['console', 'quick-add', 'capture-thumbnail', 'quick-add-action']) items.set(id, { title: 'old' });
        done();
      });
    });
    chromeMock.contextMenus.create.mockImplementation(({ id, ...properties }: { id: string }, done: () => void) => {
      const there = items.has(id);
      if (!there) items.set(id, properties);
      later.push(() => answer(there ? `Cannot create item with duplicate id ${id}` : undefined, done));
    });
    chromeMock.contextMenus.update.mockImplementation((id: string, properties: object, done: () => void) => {
      const there = items.has(id);
      if (there) items.set(id, { ...items.get(id), ...properties });
      later.push(() => answer(there ? undefined : `Cannot find menu item with id ${id}`, done));
    });
    const settle = () => {
      while (later.length > 0) later.shift()!();
    };
    const web = ['http://*/*', 'https://*/*'];
    const onPage = { contexts: ['page', 'selection', 'image', 'video', 'audio'], documentUrlPatterns: web };
    const asMade = {
      console: { title: '북마크 콘솔', ...onPage },
      'quick-add': { parentId: 'console', title: '북마크 추가…', ...onPage },
      'capture-thumbnail': { parentId: 'console', title: '이 화면을 북마크 썸네일로 쓰기', contexts: ['page'], documentUrlPatterns: web },
      'quick-add-action': { title: '이 페이지 북마크 추가…', contexts: ['action'] },
    };
    registerMenus();
    settle();
    expect(Object.fromEntries(items)).toEqual(asMade);
    expect(chromeMock.contextMenus.update).toHaveBeenCalledTimes(4);
    // onInstalled (an update of Chrome) and onStartup in one start.
    keptComeBack = false;
    chromeMock.contextMenus.update.mockClear();
    registerMenus();
    registerMenus();
    settle();
    expect(Object.fromEntries(items)).toEqual(asMade);
    expect(chromeMock.contextMenus.update).toHaveBeenCalledTimes(4);
    // Made once, nothing is made over.
    chromeMock.contextMenus.update.mockClear();
    registerMenus();
    settle();
    expect(Object.fromEntries(items)).toEqual(asMade);
    expect(chromeMock.contextMenus.update).not.toHaveBeenCalled();
  });

  it('runs a quick add for both of its menu items, and nothing for other items or without a tab', async () => {
    onMenuClicked({ menuItemId: 'console' }, tab('https://new.example/x'));
    onMenuClicked({ menuItemId: 'quick-add' }, undefined);
    onMenuClicked({ menuItemId: 'quick-add-action' }, tab('https://new.example/x'));
    onMenuClicked({ menuItemId: 'quick-add' }, tab('https://new.example/y'));
    await vi.waitFor(() => expect(chromeMock.bookmarks.create).toHaveBeenCalledTimes(2));
    expect(chromeMock.bookmarks.create.mock.calls.map(([details]) => details.url)).toEqual(['https://new.example/x', 'https://new.example/y']);
  });
});
