import { describe, expect, it } from 'vitest';
import { keepUpdate, takeUpdate } from '../../src/storage/update-note';

function fakeArea(items: Record<string, unknown> = {}) {
  return {
    items,
    get: async (key: string) => (key in items ? { [key]: items[key] } : {}),
    set: async (added: Record<string, unknown>) => void Object.assign(items, added),
    remove: async (key: string) => void delete items[key],
  };
}
const asArea = (area: ReturnType<typeof fakeArea>) => area as unknown as chrome.storage.StorageArea;

describe('the note of an update (080)', () => {
  it('says the version updated to once, the newest when several updates went by', async () => {
    const area = fakeArea({ quickAddFolder: '20' });
    expect(await takeUpdate(asArea(area))).toBeUndefined();
    await keepUpdate('0.2.0', asArea(area));
    await keepUpdate('0.3.0', asArea(area));
    expect(await takeUpdate(asArea(area))).toBe('0.3.0');
    expect(await takeUpdate(asArea(area))).toBeUndefined();
    expect(area.items).toEqual({ quickAddFolder: '20' });
  });

  it('drops a note that is not a version', async () => {
    const area = fakeArea({ updatedTo: { v: 1 } });
    expect(await takeUpdate(asArea(area))).toBeUndefined();
    expect(area.items).toEqual({});
  });
});
