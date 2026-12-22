import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/manifest.json';
import { MESSAGES } from '../../src/gallery/messages';

describe('manifest', () => {
  it('is a Manifest V3 extension with a module service worker', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.background).toEqual({ service_worker: 'background.js', type: 'module' });
  });

  it('has a toolbar action and requires Chrome 116 for runtime.getContexts (076)', () => {
    expect(manifest.action).toBeDefined();
    expect(manifest.minimum_chrome_version).toBe('116');
  });

  it('holds the only version number, the one of the newest heading in CHANGELOG.md (079)', () => {
    // Raised together by hand for every upload to the store (docs/PUBLISH_GUIDE.md 7); npm is not
    // published to, so package.json and its lock file have none.
    const npmPackage = JSON.parse(readFileSync('package.json', 'utf8')) as { version?: string };
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as { version?: string; packages: Record<string, { version?: string }> };
    expect([npmPackage.version, lock.version, lock.packages['']?.version]).toEqual([undefined, undefined, undefined]);
    // `## 0.1.0 (…)` and the like; a heading for what is not uploaded yet (`## 다음 버전`) is passed over.
    const versions = [...readFileSync('CHANGELOG.md', 'utf8').matchAll(/^## (\d[\d.]*)/gm)].map((match) => match[1]);
    expect(versions[0]).toBe(manifest.version);
  });

  it('suggests a key for opening the gallery and one for quick add (078), and has no capture shortcut (049)', () => {
    // Not a key Chrome has itself (080), which it would not give: B is its own but on a Mac (it goes to
    // the bookmark bar), S is ChromeOS's (its quick settings).
    expect(manifest.commands).toEqual({
      _execute_action: { suggested_key: { default: 'Alt+Shift+G', mac: 'Alt+Shift+B' }, description: '__MSG_actionTitle__' },
      'quick-add': { suggested_key: { default: 'Alt+Shift+S', chromeos: 'Alt+Shift+K' }, description: '__MSG_quickAddCommand__' },
    });
  });

  it('takes its name, description and titles from _locales in Korean and English, English by default (053)', () => {
    const ko = JSON.parse(readFileSync('src/_locales/ko/messages.json', 'utf8')) as Record<string, { message: string }>;
    const en = JSON.parse(readFileSync('src/_locales/en/messages.json', 'utf8')) as Record<string, { message: string }>;
    expect(manifest.default_locale).toBe('en');
    expect(Object.keys(ko).sort()).toEqual(Object.keys(en).sort());
    const used = [...JSON.stringify(manifest).matchAll(/__MSG_(\w+)__/g)].map((match) => match[1]!);
    expect(new Set(used)).toEqual(new Set(['appName', 'appDescription', 'actionTitle', 'quickAddCommand']));
    for (const key of used) {
      expect(ko[key]?.message).toBeTruthy();
      expect(en[key]?.message).toBeTruthy();
    }
    expect(ko.actionTitle!.message).toBe('북마크 콘솔 열기');
    expect(en.actionTitle!.message).toBe('Open Bookmark Console');
    // Chrome's shortcut settings name quick add's row so (078).
    expect(ko.quickAddCommand!.message).toBe('이 페이지 북마크 추가');
    expect(en.quickAddCommand!.message).toBe('Bookmark this page');
  });

  it('is named Bookmark Console, with what it is after a dash, in each language (075)', () => {
    const ko = JSON.parse(readFileSync('src/_locales/ko/messages.json', 'utf8')) as Record<string, { message: string }>;
    const en = JSON.parse(readFileSync('src/_locales/en/messages.json', 'utf8')) as Record<string, { message: string }>;
    expect(manifest.name).toBe('__MSG_appName__');
    expect(en.appName!.message).toBe('Bookmark Console – Visual Bookmark Manager');
    expect(ko.appName!.message).toBe('북마크 콘솔 – 비주얼 북마크 매니저');
    // Chrome and the store take at most 75 characters for a name, and 132 for the description (the
    // store's summary, as docs/STORE.md has it).
    for (const name of [en.appName!.message, ko.appName!.message]) expect([...name].length).toBeLessThanOrEqual(75);
    expect(en.appDescription!.message).toBe('Your Chrome bookmarks as thumbnail tiles in a tab of their own, gathered with tags. No developer server: it stays in your Chrome.');
    expect(ko.appDescription!.message).toBe('크롬 북마크를 전용 탭에서 썸네일 타일로 펼쳐 보고, 태그로 모아 봅니다. 개발자 서버 없이 내 브라우저와 크롬 동기화에만 저장합니다.');
    for (const description of [en.appDescription!.message, ko.appDescription!.message]) expect([...description].length).toBeLessThanOrEqual(132);
  });

  it('gives the toolbar button its own tooltip back after a capture, in the same words as actionTitle (075)', () => {
    // The background sets it back with t('action.title') (capture.ts): the gallery's words, kept the
    // same as the manifest's default_title in each language.
    const ko = JSON.parse(readFileSync('src/_locales/ko/messages.json', 'utf8')) as Record<string, { message: string }>;
    const en = JSON.parse(readFileSync('src/_locales/en/messages.json', 'utf8')) as Record<string, { message: string }>;
    expect(MESSAGES['action.title'].ko).toBe(ko.actionTitle!.message);
    expect(MESSAGES['action.title'].en).toBe(en.actionTitle!.message);
  });

  it('requests only permissions without install warnings beyond bookmarks, and no host permissions at install', () => {
    // unlimitedStorage (020, thumbnail photos), activeTab and contextMenus (037, capturing the page
    // from its menu; 078, quick add from the menus and its shortcut) add no install warning.
    expect(manifest.permissions).toEqual(['activeTab', 'bookmarks', 'contextMenus', 'storage', 'unlimitedStorage']);
    expect(manifest).not.toHaveProperty('host_permissions');
  });

  it('asks for websites only as an optional permission, for web previews (021)', () => {
    expect(manifest.optional_host_permissions).toEqual(['http://*/*', 'https://*/*']);
  });

  it('names the icons in src/icons for the extension (16 to 128) and the toolbar (16, 32)', () => {
    const icons = { '16': 'icons/icon-16.png', '32': 'icons/icon-32.png', '48': 'icons/icon-48.png', '128': 'icons/icon-128.png' };
    expect(manifest.icons).toEqual(icons);
    expect(manifest.action.default_icon).toEqual({ '16': icons['16'], '32': icons['32'] });
    for (const file of Object.values(icons)) expect(existsSync(path.join('src', file))).toBe(true);
  });
});
