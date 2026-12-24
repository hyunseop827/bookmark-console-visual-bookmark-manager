import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bookmarkBar,
  displayHost,
  displayMeta,
  displayTitle,
  flattenBookmarks,
  isOpenable,
  nodesOf,
  opensAsLink,
  readBookmarkTree,
  topLevel,
  trimBlank,
} from '../../src/gallery/bookmarks';
import { folderKey, folderPlace } from '../../src/gallery/folder-colors';
import { folderChoices } from '../../src/gallery/move-picker';

type Node = chrome.bookmarks.BookmarkTreeNode;

function folder(id: string, title: string, children: Node[]): Node {
  return { id, title, children, parentId: '0', syncing: false } as Node;
}

/** The unnamed root node getTree() returns; it has no parentId. */
function root(children: Node[]): Node {
  return { id: '0', title: '', children, syncing: false } as Node;
}

function bookmark(id: string, title: string, url: string, extra: Partial<Node> = {}): Node {
  return { id, title, url, parentId: 'x', syncing: false, ...extra } as Node;
}

describe('flattenBookmarks', () => {
  it('lists bookmarks in tree order with their folder path, skipping folders, the root name and the bookmark bar (054)', () => {
    const tree = [
      root([
        folder('1', '북마크바', [
          bookmark('10', 'A', 'https://a.example/'),
          folder('11', '음악', [bookmark('12', 'B', 'https://b.example/'), folder('13', '빈 폴더', [])]),
          bookmark('14', 'C', 'https://c.example/'),
        ]),
        folder('2', '기타 북마크', [bookmark('20', 'D', 'https://d.example/')]),
      ]),
    ];
    expect(flattenBookmarks(tree)).toEqual([
      { id: '10', title: 'A', url: 'https://a.example/', folderPath: [], parentId: '1', editable: true },
      { id: '12', title: 'B', url: 'https://b.example/', folderPath: ['음악'], parentId: '11', editable: true },
      { id: '14', title: 'C', url: 'https://c.example/', folderPath: [], parentId: '1', editable: true },
      { id: '20', title: 'D', url: 'https://d.example/', folderPath: ['기타 북마크'], parentId: '2', editable: true },
    ]);
  });

  it('gives each bookmark the folder it is in, however deep (078)', () => {
    const tree = [
      root([
        folder('1', '북마크바', [folder('11', '음악', [folder('111', '재즈', [bookmark('5', 'deep', 'https://deep.example/')])])]),
        folder('2', '기타 북마크', [bookmark('6', 'other', 'https://other.example/')]),
      ]),
    ];
    expect(flattenBookmarks(tree).map(({ id, parentId }) => ({ id, parentId }))).toEqual([
      { id: '5', parentId: '111' },
      { id: '6', parentId: '2' },
    ]);
  });

  it('marks bookmarks Chrome does not let extensions change as not editable', () => {
    const tree = [root([folder('1', 'F', [bookmark('5', '관리됨', 'https://m.example/', { unmodifiable: 'managed' })])])];
    expect(flattenBookmarks(tree)[0]?.editable).toBe(false);
  });

  it('returns an empty list for an empty tree or folders without bookmarks', () => {
    expect(flattenBookmarks([])).toEqual([]);
    expect(flattenBookmarks([root([folder('1', '북마크바', [])])])).toEqual([]);
  });

  it('keeps an empty-url bookmark as a bookmark, not a folder', () => {
    const tree = [root([folder('1', 'F', [bookmark('5', 'x', '')])])];
    expect(flattenBookmarks(tree)).toHaveLength(1);
  });

  it('handles deep nesting', () => {
    let node: Node = bookmark('leaf', 'deep', 'https://deep.example/');
    for (let i = 0; i < 200; i += 1) node = folder(`f${i}`, `f${i}`, [node]);
    const [item] = flattenBookmarks([root([node])]);
    // The outermost folder is the bookmark bar (the root's first child), whose name is left out (054).
    expect(item?.folderPath).toHaveLength(199);
  });
});

describe('nodesOf', () => {
  it('finds every bookmark and folder by its id, however deep, adding to the map given', () => {
    const page = bookmark('5', 'A', 'https://a.example/');
    const inner = folder('4', '재즈', [page]);
    const nodes = nodesOf([root([folder('1', '북마크바', [inner]), folder('2', '기타 북마크', [])])]);
    expect([...nodes.keys()]).toEqual(['0', '1', '4', '5', '2']);
    expect(nodes.get('5')).toBe(page);
    const kept = new Map([['9', page]]);
    expect(nodesOf([inner], kept)).toBe(kept);
    expect([...kept.keys()]).toEqual(['9', '4', '5']);
  });
});

describe('displayHost', () => {
  it('drops a leading www. and keeps other subdomains', () => {
    expect(displayHost('https://www.youtube.com/watch?v=1')).toBe('youtube.com');
    expect(displayHost('https://m.youtube.com/')).toBe('m.youtube.com');
  });

  it('shows internationalized hosts in Unicode', () => {
    expect(displayHost('https://한국.kr/')).toBe('한국.kr');
    expect(displayHost('https://www.xn--3e0b707e.kr/')).toBe('한국.kr');
    expect(displayHost('https://www.xn--pple-43d.com/')).toBe('xn--pple-43d.com');
  });

  it('returns "" for URLs without a host or invalid URLs', () => {
    expect(displayHost('javascript:alert(1)')).toBe('');
    expect(displayHost('not a url')).toBe('');
    expect(displayHost('')).toBe('');
  });
});

describe('displayTitle', () => {
  it('prefers the trimmed title, then the host, then the url', () => {
    expect(displayTitle({ title: '  힙합 모음  ', url: 'https://x.example/' })).toBe('힙합 모음');
    expect(displayTitle({ title: '   ', url: 'https://www.x.example/a' })).toBe('x.example');
    expect(displayTitle({ title: '', url: 'javascript:void(0)' })).toBe('javascript:void(0)');
  });

  it('treats invisible characters like blanks', () => {
    expect(displayTitle({ title: '\u200b', url: 'https://x.example/' })).toBe('x.example');
    expect(displayTitle({ title: '\ufeff 제목 \u200d', url: 'https://x.example/' })).toBe('제목');
    expect(displayTitle({ title: '\u3164', url: 'https://x.example/' })).toBe('x.example');
    expect(displayTitle({ title: '\u2800\ufe0f\u115f\uffa0', url: 'https://x.example/' })).toBe('x.example');
    expect(displayTitle({ title: '❤️', url: 'https://x.example/' })).toBe('❤️');
    expect(displayTitle({ title: '\ufe0f\ufe0f', url: 'https://x.example/' })).toBe('x.example');
  });
});

describe('trimBlank', () => {
  it('trims whitespace and format characters but keeps them inside', () => {
    expect(trimBlank(' \u200b a\u200db \u3000')).toBe('a\u200db');
    expect(trimBlank('')).toBe('');
    expect(trimBlank('\u3164 이름 \u3164')).toBe('이름');
    expect(trimBlank('🎵\ufe0f ')).toBe('🎵\ufe0f');
    const england = '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}';
    expect(trimBlank(`England ${england}`)).toBe(`England ${england}`);
    expect(trimBlank(`${england} \u200b`)).toBe(england);
  });
});

describe('displayMeta', () => {
  it('joins host and folder path, leaving out empty parts', () => {
    expect(displayMeta({ url: 'https://www.a.example/', folderPath: ['북마크바', '음악'] })).toBe('a.example · 북마크바 / 음악');
    expect(displayMeta({ url: 'file:///tmp/a.html', folderPath: ['북마크바'] })).toBe('북마크바');
    expect(displayMeta({ url: 'https://a.example/', folderPath: [] })).toBe('a.example');
    expect(displayMeta({ url: 'javascript:1', folderPath: [] })).toBe('');
  });
});

describe('two sets of top-level folders (080): the account’s and this device’s, since Chrome 134', () => {
  afterEach(() => vi.unstubAllGlobals());

  const top = (id: string, folderType: 'bookmarks-bar' | 'other' | 'mobile', syncing: boolean, children: Node[] = []): Node =>
    ({ id, title: { 'bookmarks-bar': '북마크바', other: '기타 북마크', mobile: '모바일 북마크' }[folderType], parentId: '0', folderType, syncing, children }) as Node;
  const songs = (id: string, parentId: string) => ({ ...folder(id, '음악', [bookmark(`${id}0`, id, `https://${id}.example/`)]), parentId }) as Node;
  const index = (tree: Node[]) => {
    const nodes = new Map<string, Node>();
    const walk = (node: Node) => {
      nodes.set(node.id, node);
      node.children?.forEach(walk);
    };
    tree.forEach(walk);
    return nodes;
  };
  /** This device's folders first, as Chrome may list them. */
  const both = () => [
    root([top('1', 'bookmarks-bar', false, [songs('11', '1')]), top('2', 'other', false, [songs('21', '2')]), top('5', 'bookmarks-bar', true, [songs('51', '5')]), top('6', 'other', true, [songs('61', '6')])]),
  ];

  it('takes the account’s bookmark bar for the home, unless only the device’s has anything in it', () => {
    const [device, , account] = both()[0]!.children!;
    expect(bookmarkBar([device!, account!])).toBe(account);
    expect(bookmarkBar([account!, device!])).toBe(account);
    const empty = { ...account!, children: [] };
    expect(bookmarkBar([empty, device!])).toBe(device);
    expect(bookmarkBar([{ ...device!, children: [] }, empty])).toBe(empty);
    // One bar, wherever it stands; before Chrome 134, which does not say, the first folder.
    expect(bookmarkBar([top('2', 'other', false), device!])).toBe(device);
    expect(bookmarkBar([folder('1', '북마크바', []), folder('2', '기타 북마크', [])])?.id).toBe('1');
    expect(bookmarkBar([])).toBeUndefined();
  });

  it('shows the other set beside the home, after the account’s and named as this device’s, in the list, the paths and the folders to move to', async () => {
    vi.stubGlobal('chrome', { bookmarks: { getTree: async () => both() } });
    const tree = await readBookmarkTree();
    const { bar, others } = topLevel(tree);
    expect(bar?.id).toBe('5');
    expect(others.map((node) => node.title)).toEqual(['기타 북마크', '북마크바 (이 기기에만)', '기타 북마크 (이 기기에만)']);
    // The account's bookmark of a page in both is the first: the one 하나만 남기기 (rail.ts keepOne) keeps.
    expect(flattenBookmarks(tree).map((item) => item.folderPath)).toEqual([
      ['음악'],
      ['기타 북마크', '음악'],
      ['북마크바 (이 기기에만)', '음악'],
      ['기타 북마크 (이 기기에만)', '음악'],
    ]);
    // Moving the account's 음악, in the bookmark bar.
    const choices = folderChoices(index(tree), '0', '51').map(({ name, path }) => (path ? `${path} › ${name}` : name));
    expect(choices).toEqual(['기타 북마크', '기타 북마크 › 음악', '북마크바 (이 기기에만)', '북마크바 (이 기기에만) › 음악', '기타 북마크 (이 기기에만)', '기타 북마크 (이 기기에만) › 음악']);
  });

  it('keeps the folders of both sets under the keys a PC with one set has for them, whichever set that is', () => {
    const nodes = index(both());
    for (const syncing of [true, false]) {
      const one = index([root([top('1', 'bookmarks-bar', syncing, [songs('11', '1')]), top('2', 'other', syncing, [songs('21', '2')])])]);
      for (const [id, account, device] of [['1', '5', '1'], ['11', '51', '11'], ['2', '6', '2'], ['21', '61', '21']] as const) {
        expect(folderKey(nodes, account)).toBe(folderKey(one, id));
        expect(folderKey(nodes, device)).toBe(folderKey(one, id));
      }
    }
    expect(folderPlace(nodes, '51')).toEqual(['0', '음악']);
    expect(folderPlace(nodes, '21')).toEqual(['1', '음악']);
  });

  it('leaves the names as they are with one set', async () => {
    const tree = [root([top('1', 'bookmarks-bar', false, [songs('11', '1')]), top('2', 'other', false)])];
    vi.stubGlobal('chrome', { bookmarks: { getTree: async () => tree } });
    expect((await readBookmarkTree())[0]!.children!.map((node) => node.title)).toEqual(['북마크바', '기타 북마크']);
  });
});

describe('isOpenable', () => {
  it('rejects bookmarklets in any case and accepts other schemes', () => {
    expect(isOpenable('javascript:alert(1)')).toBe(false);
    expect(isOpenable('  JavaScript:alert(1)')).toBe(false);
    expect(isOpenable('https://a.example/')).toBe(true);
    expect(isOpenable('chrome://settings')).toBe(true);
    expect(isOpenable('file:///tmp/a.html')).toBe(true);
    expect(isOpenable('java\tscript:alert(1)')).toBe(false);
    expect(isOpenable('\njavascript:alert(1)')).toBe(false);
    expect(isOpenable('data:text/html,hi')).toBe(true);
    expect(isOpenable('not a url')).toBe(true);
    expect(isOpenable('')).toBe(true);
  });
});

describe('opensAsLink', () => {
  it('is true only for http and https', () => {
    expect(opensAsLink('https://a.example/')).toBe(true);
    expect(opensAsLink('HTTP://a.example/')).toBe(true);
    expect(opensAsLink('chrome://settings/')).toBe(false);
    expect(opensAsLink('file:///tmp/a.html')).toBe(false);
    expect(opensAsLink('data:text/html,hi')).toBe(false);
    expect(opensAsLink('about:blank')).toBe(false);
    expect(opensAsLink('not a url')).toBe(false);
  });
});
