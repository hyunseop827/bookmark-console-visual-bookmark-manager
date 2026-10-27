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

  it('registers the action shortcut without a default key', () => {
    expect(manifest.commands).toEqual({ _execute_action: { description: '북마크 갤러리 열기' } });
  });

  it('requests only the bookmarks, storage and unlimitedStorage permissions and no host permissions at install', () => {
    // unlimitedStorage (020, thumbnail photos) adds no install warning.
    expect(manifest.permissions).toEqual(['bookmarks', 'storage', 'unlimitedStorage']);
    expect(manifest).not.toHaveProperty('host_permissions');
  });

  it('asks for websites only as an optional permission, for web previews (021)', () => {
    expect(manifest.optional_host_permissions).toEqual(['http://*/*', 'https://*/*']);
  });
});
