import { describe, expect, it } from 'vitest';
import { RECENT_FOLDERS, filterChoices, folderChoices, readRecent, withRecent } from '../../src/gallery/move-picker';

type Node = chrome.bookmarks.BookmarkTreeNode;

function treeOf(): Map<string, Node> {
  const node = (id: string, title: string, parentId?: string, children?: Node[], url?: string): Node =>
    ({ id, title, parentId, children, url, syncing: false }) as Node;
  const jazz = node('5', '재즈', '4', []);
  const a = node('7', 'A', '1', undefined, 'https://a.example/');
  const music = node('4', '음악', '1', [jazz]);
  const study = node('6', '', '1', []);
  const bar = node('1', '북마크바', '0', [music, study, a]);
  const other = node('2', '기타 북마크', '0', []);
  const root = node('0', '', undefined, [bar, other]);
  return new Map([root, bar, other, music, jazz, study, a].map((entry) => [entry.id, entry]));
}

describe('folderChoices', () => {
  it('lists every folder but the root and the one it is in, in the order of the tree, with the folders above', () => {
    expect(folderChoices(treeOf(), '0', '7')).toEqual([
      { id: '4', name: '음악', path: '' },
      { id: '5', name: '재즈', path: '음악' },
      { id: '6', name: '이름 없는 폴더', path: '' },
      { id: '2', name: '기타 북마크', path: '' },
    ]);
  });

  it('names the bookmark bar 맨 위 and leaves it out of the paths below it (054)', () => {
    expect(folderChoices(treeOf(), '0', '5')).toEqual([
      { id: '1', name: '맨 위', path: '' },
      { id: '6', name: '이름 없는 폴더', path: '' },
      { id: '2', name: '기타 북마크', path: '' },
    ]);
  });

  it('leaves out a folder being moved and what is inside it', () => {
    expect(folderChoices(treeOf(), '0', '4').map((choice) => choice.id)).toEqual(['6', '2']);
  });

  it('puts the recent ones first, in their order, skipping ids that are not choices', () => {
    expect(folderChoices(treeOf(), '0', '7', ['2', 'gone', '1', '5']).map((choice) => choice.id)).toEqual(['2', '5', '4', '6']);
  });

  it('puts the folder it is in now first, marked, with the recent ones after it (078: quick add)', () => {
    expect(folderChoices(treeOf(), '0', '7', ['2', '1', '5'], { withCurrent: true })).toEqual([
      { id: '1', name: '맨 위', path: '', current: true },
      { id: '2', name: '기타 북마크', path: '' },
      { id: '5', name: '재즈', path: '음악' },
      { id: '4', name: '음악', path: '' },
      { id: '6', name: '이름 없는 폴더', path: '' },
    ]);
    // In a folder below the bar: its path as for any folder; the bar is a choice then.
    expect(folderChoices(treeOf(), '0', '5', [], { withCurrent: true }).slice(0, 2)).toEqual([
      { id: '4', name: '음악', path: '', current: true },
      { id: '1', name: '맨 위', path: '' },
    ]);
    // Filtering keeps it first among the folders that match.
    expect(filterChoices(folderChoices(treeOf(), '0', '7', [], { withCurrent: true }), '맨').map((choice) => choice.id)).toEqual(['1']);
  });

  it('has nothing for an unknown bookmark or root', () => {
    expect(folderChoices(treeOf(), '0', 'nope')).toEqual([]);
    expect(folderChoices(treeOf(), undefined, '7')).toEqual([]);
  });
});

describe('filterChoices', () => {
  const choices = folderChoices(treeOf(), '0', '7');
  it('keeps all for nothing typed, names first then paths, every word, any case', () => {
    expect(filterChoices(choices, '  ')).toEqual(choices);
    expect(filterChoices(choices, '음악').map((choice) => choice.id)).toEqual(['4', '5']);
    expect(filterChoices(choices, '음악 재즈').map((choice) => choice.id)).toEqual(['5']);
    expect(filterChoices(choices, '기타').map((choice) => choice.id)).toEqual(['2']);
    expect(filterChoices(choices, 'zzz')).toEqual([]);
  });
});

describe('readRecent and withRecent', () => {
  it('reads a list of ids, at most a few, and nothing from anything else', () => {
    expect(readRecent('["4","5",6]')).toEqual(['4', '5']);
    expect(readRecent(JSON.stringify(['1', '2', '3', '4', '5', '6', '7']))).toHaveLength(RECENT_FOLDERS);
    for (const text of [null, '', 'x', '{}', '7']) expect(readRecent(text)).toEqual([]);
  });

  it('puts an id in front once, keeping a few', () => {
    expect(withRecent(['4', '5'], '5')).toEqual(['5', '4']);
    expect(withRecent(['1', '2', '3', '4', '5'], '9')).toEqual(['9', '1', '2', '3', '4']);
  });
});
