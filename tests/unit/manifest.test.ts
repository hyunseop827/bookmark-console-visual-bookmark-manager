import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/manifest.json';

describe('manifest', () => {
  it('is a Manifest V3 extension with a module service worker', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.background).toEqual({ service_worker: 'background.js', type: 'module' });
  });

  it('has a toolbar action and requires Chrome 114 for runtime.getContexts', () => {
    expect(manifest.action).toBeDefined();
    expect(manifest.minimum_chrome_version).toBe('114');
  });

  it('registers the action and capture shortcuts without default keys', () => {
    expect(manifest.commands).toEqual({
      _execute_action: { description: '북마크 갤러리 열기' },
      'capture-thumbnail': { description: '지금 화면을 북마크 썸네일로 쓰기' },
    });
  });

  it('requests only permissions without install warnings beyond bookmarks, and no host permissions at install', () => {
    // unlimitedStorage (020, thumbnail photos), activeTab and contextMenus (037, capturing the page
    // from its menu or shortcut) add no install warning.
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
