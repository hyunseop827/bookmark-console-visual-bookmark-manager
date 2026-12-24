import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_CHOICES, isLanguageChoice, languageFor, locale, localeFor, num, setLang, t } from '../../src/gallery/i18n';
import { MESSAGES, type MessageKey } from '../../src/gallery/messages';
import { VIEWS } from '../../src/gallery/view';
import { BOOKMARK_FILTERS, CATEGORIES } from '../../src/gallery/rail';
import { BACKDROPS } from '../../src/gallery/backdrop';
import { backdropLabel } from '../../src/gallery/palette';
import { SHORTCUT_ACTIONS, assignKey, defaultShortcuts } from '../../src/gallery/shortcuts';
import { folderSummary } from '../../src/gallery/render';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe('i18n', () => {
  afterEach(() => setLang('ko'));

  it('has every message in Korean and English, with the same {parts}', () => {
    for (const [key, message] of Object.entries(MESSAGES) as [MessageKey, { ko: string; en: string; enOne?: string }][]) {
      expect(message.ko.trim(), key).not.toBe('');
      expect(message.en.trim(), key).not.toBe('');
      expect(placeholders(message.en), key).toEqual(placeholders(message.ko));
      if (message.enOne !== undefined) {
        expect(placeholders(message.ko), key).toContain('n');
        expect(placeholders(message.enOne), key).toEqual(placeholders(message.ko).filter((name) => name !== 'n'));
      }
    }
  });

  it('knows every key the page marks in index.html', () => {
    const html = readFileSync('src/gallery/index.html', 'utf8');
    const keys = [
      ...[...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)].map((match) => match[1]!),
      ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((match) => match[1]!.split(';').map((pair) => pair.split(':')[1]!.trim())),
    ];
    expect(keys.length).toBeGreaterThan(40);
    for (const key of keys) expect(MESSAGES, key).toHaveProperty([key]);
  });

  it('has the same Korean words in index.html as in the messages (084)', () => {
    // The page is written with them, and t() puts them in again once it runs: changed in one place only, they would differ.
    const html = readFileSync('src/gallery/index.html', 'utf8');
    const words = [...html.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)</g)];
    expect(words.length).toBeGreaterThan(80);
    for (const [, key, text] of words) expect(text!.trim(), key).toBe(MESSAGES[key as MessageKey].ko);
  });

  it('knows every key the quick add’s window marks in quick-add.html (078), in both languages', () => {
    const html = readFileSync('src/gallery/quick-add.html', 'utf8');
    const keys = [
      ...[...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)].map((match) => match[1]!),
      ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((match) => match[1]!.split(';').map((pair) => pair.split(':')[1]!.trim())),
    ];
    expect(keys).toEqual(expect.arrayContaining(['quickAdd.name', 'quickAdd.tags', 'quickAdd.folder', 'quickAdd.remove', 'quickAdd.done', 'move.filter']));
    for (const key of keys) expect(MESSAGES, key).toHaveProperty([key]);
    expect(t('quickAdd.added')).toBe('북마크했습니다');
    expect(t('menu.quickAdd')).toBe('북마크 추가…');
    setLang('en');
    expect(t('quickAdd.added')).toBe('Bookmarked');
    expect(t('menu.quickAdd')).toBe('Add bookmark…');
    expect(t('shortcuts.unset')).toBe('Not set');
  });

  it('follows the browser at first: Korean for Korean, English for any other language', () => {
    expect(languageFor('auto', 'ko')).toBe('ko');
    expect(languageFor('auto', 'ko-KR')).toBe('ko');
    expect(languageFor('auto', 'en-US')).toBe('en');
    expect(languageFor('auto', 'ja')).toBe('en');
    expect(languageFor('auto', undefined)).toBe('ko');
    expect(languageFor('en', 'ko')).toBe('en');
    expect(languageFor('ko', 'en-US')).toBe('ko');
    expect(LANGUAGE_CHOICES.map((choice) => choice.value)).toEqual(['auto', 'ko', 'en']);
    expect(LANGUAGE_CHOICES.map((choice) => choice.label)).toEqual(['자동 (브라우저 언어)', '한국어', 'English']);
    setLang('en');
    expect(LANGUAGE_CHOICES.map((choice) => choice.label)).toEqual(['Automatic (browser language)', '한국어', 'English']);
    setLang('ko');
    expect(isLanguageChoice('en')).toBe(true);
    expect(isLanguageChoice('fr')).toBe(false);
  });

  it('fills {parts}, and says one in English in the singular', () => {
    expect(locale()).toBe('ko-KR');
    expect(t('count.bookmarks', { n: num(1234) })).toBe('북마크 1,234개');
    expect(t('move.done', { name: 'a', folder: 'b' })).toBe('‘a’을(를) ‘b’ 폴더로 옮겼습니다.');
    setLang('en');
    expect(locale()).toBe('en-US');
    expect(t('count.bookmarks', { n: num(1234) })).toBe('1,234 bookmarks');
    expect(t('count.bookmarks', { n: num(1) })).toBe('1 bookmark');
    expect(t('rail.wheel', { n: 1 })).toBe('1 tag');
    expect(t('count.found', { n: 1, total: 1 })).toBe('Bookmarks: 1 of 1');
    expect(t('move.done', { name: 'a', folder: 'b' })).toBe('Moved “a” to “b”.');
  });

  it('writes numbers and dates in English as Chrome’s own English does, else as in America (079)', () => {
    expect(localeFor('ko', 'en-GB')).toBe('ko-KR');
    expect(localeFor('ko', undefined)).toBe('ko-KR');
    expect(localeFor('en', 'en-GB')).toBe('en-GB');
    expect(localeFor('en', 'en-AU')).toBe('en-AU');
    for (const browser of ['en-US', 'ja', 'ko', undefined]) expect(localeFor('en', browser), browser).toBe('en-US');
    // One Intl cannot read is no reason to stop the clock.
    expect(localeFor('en', 'en_GB')).toBe('en-US');
    // As the clock writes them (gallery.ts): British English without AM or PM, the day before the month.
    const parts = (browser: string, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(localeFor('en', browser), options).formatToParts(new Date(2026, 11, 17, 19, 5)).map((part) => part.type);
    expect(parts('en-GB', { hour: 'numeric', minute: '2-digit' })).not.toContain('dayPeriod');
    expect(parts('en-US', { hour: 'numeric', minute: '2-digit' })).toContain('dayPeriod');
    const date = { month: 'long', day: 'numeric', weekday: 'long' } as const;
    expect(parts('en-GB', date).indexOf('day')).toBeLessThan(parts('en-GB', date).indexOf('month'));
    expect(parts('en-US', date).indexOf('day')).toBeGreaterThan(parts('en-US', date).indexOf('month'));
  });

  it('takes the English for numbers and dates from Chrome itself, as the page opens (079)', async () => {
    // Chrome in British English, read once when the module loads: a fresh one.
    vi.stubGlobal('chrome', { i18n: { getUILanguage: () => 'en-GB' } });
    try {
      vi.resetModules();
      const fresh = await import('../../src/gallery/i18n');
      expect(fresh.locale()).toBe('en-GB');
      // As the clock writes the time with it (gallery.ts): no AM or PM.
      expect(new Intl.DateTimeFormat(fresh.locale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 11, 17, 19, 5))).toBe('19:05');
      fresh.setLang('ko');
      expect(fresh.locale()).toBe('ko-KR');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('gives the menus, categories, backdrops and shortcuts in the language shown now', () => {
    expect(VIEWS.map((view) => view.label)).toEqual(['작은 타일', '보통 타일', '큰 타일', '목록']);
    const backdropNames = () => ['solid-navy', 'picture-ocean'].map((id) => backdropLabel(BACKDROPS.find((backdrop) => backdrop.id === id)!));
    expect(backdropNames()).toEqual(['단색 · 남색', '밤바다']);
    setLang('en');
    expect(VIEWS.map((view) => view.label)).toEqual(['Small tiles', 'Medium tiles', 'Large tiles', 'List']);
    expect(CATEGORIES.map((category) => category.label)).toEqual(['All', 'Bookmarks', 'Folders', 'Tags', 'Untagged', 'Duplicates']);
    // Not 'All' twice: 보여 줄 것's All (전체) shows right above 북마크's filter (078).
    expect(BOOKMARK_FILTERS.map((filter) => filter.label)).toEqual(['All bookmarks', 'Untagged', 'Duplicates']);
    expect(backdropNames()[0]).toBe('Solid · Navy');
    expect(SHORTCUT_ACTIONS[0]!.label).toBe('Go to search');
    expect(folderSummary({ bookmarks: 1, folders: 2 })).toBe('1 bookmark · 2 folders');
    expect(folderSummary({ bookmarks: 0, folders: 0 })).toBe('Empty');
    const taken = assignKey(defaultShortcuts(), 'view', '/');
    expect(taken).toEqual({ ok: false, reason: 'The / key is already used for “Go to search”.' });
  });
});
