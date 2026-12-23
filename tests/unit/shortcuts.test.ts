import { describe, expect, it } from 'vitest';
import { SHORTCUT_ACTIONS, actionOf, assignKey, defaultShortcuts, isReserved, isUndoKey, keyName, parseShortcuts, showKey } from '../../src/gallery/shortcuts';

const press = (key: string, mods: Partial<{ ctrlKey: boolean; altKey: boolean; metaKey: boolean; shiftKey: boolean; isComposing: boolean }> = {}) => ({
  key,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  shiftKey: false,
  ...mods,
});

describe('keyName', () => {
  it('names letters in upper case, characters as typed, and modifiers first', () => {
    expect(keyName(press('t'))).toBe('T');
    expect(keyName(press('T', { shiftKey: true }))).toBe('T');
    expect(keyName(press('?', { shiftKey: true }))).toBe('?');
    expect(keyName(press('/'))).toBe('/');
    expect(keyName(press('k', { ctrlKey: true }))).toBe('Ctrl+K');
    expect(keyName(press('k', { metaKey: true, altKey: true }))).toBe('Alt+Cmd+K');
    expect(keyName(press('F2', { shiftKey: true }))).toBe('Shift+F2');
    expect(keyName(press('ㅅ'))).toBe('ㅅ');
    expect(keyName(press(' '))).toBe('Space');
    expect(keyName(press(' ', { ctrlKey: true }))).toBe('Ctrl+Space');
  });

  it('names a letter key by its letter when it types something else (Korean input, Option on a Mac)', () => {
    expect(keyName({ ...press('ㅅ'), code: 'KeyT' })).toBe('T');
    expect(keyName({ ...press('˚', { altKey: true }), code: 'KeyK' })).toBe('Alt+K');
    // A Latin letter stays the letter typed (another layout's letter is that letter).
    expect(keyName({ ...press('k'), code: 'KeyT' })).toBe('K');
    // Not a letter key: the character typed.
    expect(keyName({ ...press('?', { shiftKey: true }), code: 'Slash' })).toBe('?');
    // Option with a dead key on a Mac (Option+E, Option+N): the letter.
    expect(keyName({ ...press('Dead', { altKey: true }), code: 'KeyE' })).toBe('Alt+E');
    expect(keyName({ ...press('Dead', { altKey: true }), code: 'KeyN' })).toBe('Alt+N');
    // A dead key off the letters waits for the next press.
    expect(keyName({ ...press('Dead'), code: 'BracketLeft' })).toBeUndefined();
    expect(keyName(press('Dead'))).toBeUndefined();
  });

  it('keeps symbols that other layouts put on letter keys', () => {
    // AZERTY: ? is Shift on the M key, , is the M key.
    expect(keyName({ ...press('?', { shiftKey: true }), code: 'KeyM' })).toBe('?');
    expect(keyName({ ...press(','), code: 'KeyM' })).toBe(',');
    // Dvorak: ; on the Z key, ' on the Q key; its letters stay its letters.
    expect(keyName({ ...press(';'), code: 'KeyZ' })).toBe(';');
    expect(keyName({ ...press("'"), code: 'KeyQ' })).toBe("'");
    expect(keyName({ ...press('a'), code: 'KeyQ' })).toBe('A');
  });

  it('is undefined for a modifier alone, a dead key, or while composing', () => {
    for (const key of ['Shift', 'Control', 'Alt', 'Meta', 'Dead', 'Process', 'Unidentified']) expect(keyName(press(key))).toBeUndefined();
    expect(keyName(press('a', { isComposing: true }))).toBeUndefined();
  });
});

describe('isReserved and showKey', () => {
  it('keeps the moving, opening and closing keys out, with or without Shift', () => {
    for (const name of ['Escape', 'Tab', 'Enter', 'Space', 'ArrowUp', 'Home', 'End', 'Shift+Tab', 'Backspace', 'Ctrl+Enter', 'Cmd+Enter', 'Alt+ArrowLeft', 'Ctrl+Shift+Tab', 'Ctrl+Space']) {
      expect(isReserved(name)).toBe(true);
    }
    // The keys of the chosen tile (046): F2, Delete, Shift+F10 and the menu key, with any modifier.
    for (const name of ['F2', 'Shift+F2', 'Delete', 'F10', 'Shift+F10', 'ContextMenu']) expect(isReserved(name)).toBe(true);
    for (const name of ['T', '/', 'Ctrl+K', 'Shift+F3', 'F9', 'Alt+K']) expect(isReserved(name)).toBe(false);
  });

  it('keeps Ctrl+Z and ⌘Z for undoing (080), not Z otherwise; a key kept for them before is given up', () => {
    for (const name of ['Ctrl+Z', 'Cmd+Z']) expect(isReserved(name)).toBe(true);
    for (const name of ['Z', 'Alt+Z', 'Ctrl+Alt+Z']) expect(isReserved(name)).toBe(false);
    expect(parseShortcuts(JSON.stringify({ ...defaultShortcuts(), view: 'Ctrl+Z' })).view).toBe('');
    for (const mods of [{ ctrlKey: true }, { metaKey: true }]) {
      expect(isUndoKey(press('z', mods))).toBe(true);
      // By its place while typing Korean, and not with Shift (redo) or Alt.
      expect(isUndoKey({ ...press('ㅋ', mods), code: 'KeyZ' })).toBe(true);
      expect(isUndoKey(press('Z', { ...mods, shiftKey: true }))).toBe(false);
      expect(isUndoKey(press('z', { ...mods, altKey: true }))).toBe(false);
    }
    expect(isUndoKey(press('z'))).toBe(false);
  });

  it('shows no key as 없음, and Cmd as ⌘', () => {
    expect(showKey('')).toBe('없음');
    expect(showKey('Cmd+K')).toBe('⌘+K');
  });
});

describe('parseShortcuts', () => {
  it('gives the first keys for nothing kept or anything unreadable', () => {
    for (const saved of [null, '', 'not json', '[]', '"T"', 'null', '3']) expect(parseShortcuts(saved)).toEqual(defaultShortcuts());
  });

  it('keeps chosen and cleared keys, and gives a missing action its first key', () => {
    expect(parseShortcuts(JSON.stringify({ search: 'Ctrl+K', view: '' }))).toEqual({ ...defaultShortcuts(), search: 'Ctrl+K', view: '' });
  });

  it('drops reserved, repeated and non-string keys, and unknown actions', () => {
    const parsed = parseShortcuts(JSON.stringify({ search: 'Enter', palette: 'V', view: 'V', newFolder: 5, other: 'X' }));
    // palette takes V first; view's V is taken; search's Enter is reserved; newFolder's 5 is no key.
    expect(parsed).toEqual({ search: '', palette: 'V', view: '', newFolder: '', help: '?' });
    for (const value of [null, true, {}, []]) expect(parseShortcuts(JSON.stringify({ search: value })).search).toBe('');
    expect(parsed).not.toHaveProperty('other');
  });

  it('keeps every name keyName gives, so a key chosen in the window survives a reload', () => {
    const presses = [
      press('t'),
      press('?', { shiftKey: true }),
      press('k', { ctrlKey: true }),
      press('F2', { shiftKey: true }),
      { ...press('Dead', { altKey: true }), code: 'KeyE' },
      { ...press('ㅅ'), code: 'KeyT' },
      press('ㅅ'),
      press('क्ष', { shiftKey: true }),
      { ...press('क्ष'), code: 'KeyX' },
      press('և'),
      press('ß'),
      press('ß', { shiftKey: true }),
      press('+', { ctrlKey: true }),
      press('#', { metaKey: true, shiftKey: true }),
      { ...press('µ', { altKey: true }), code: 'Semicolon' },
    ];
    for (const event of presses) {
      const name = keyName(event)!;
      expect(name).toBeDefined();
      expect(parseShortcuts(JSON.stringify({ search: name })).search).toBe(isReserved(name) ? '' : name);
    }
  });

  it('names any blank Space, so Option+Space (a no-break space) is refused like Space', () => {
    expect(keyName({ ...press(' ', { altKey: true }), code: 'Space' })).toBe('Alt+Space');
    expect(isReserved('Alt+Space')).toBe(true);
  });

  it('keeps only names of the shape keyName gives', () => {
    for (const value of ['Alt', 'Shift', 'Control', 'Meta', 'Dead', 'Process', 'Unidentified', 'Ctrl+Shift', 'Ctrl+Alt', 'Alt+ ', 'Shift+?', 'Shift+T']) {
      expect(parseShortcuts(JSON.stringify({ search: value })).search).toBe('');
    }
    for (const value of [' ', 't', 'ctrl+enter', 'Ctrl+k', 'Shift+T', 'Alt+Ctrl+K', '', 'Ctrl+']) {
      expect(parseShortcuts(JSON.stringify({ search: value })).search).toBe('');
    }
    for (const value of ['Ctrl+K', 'Alt+Cmd+K', 'Shift+F3', 'F5', '?', 'ㅅ', 'Ctrl++', 'Cmd+#']) {
      expect(parseShortcuts(JSON.stringify({ search: value })).search).toBe(value);
    }
  });

  it('does not give a missing action a first key another action took', () => {
    expect(parseShortcuts(JSON.stringify({ search: 'T' }))).toEqual({ ...defaultShortcuts(), search: 'T', palette: '' });
  });
});

describe('assignKey and actionOf', () => {
  it('gives an action a free key, or takes its key away', () => {
    const changed = assignKey(defaultShortcuts(), 'search', 'Ctrl+K');
    expect(changed).toEqual({ ok: true, shortcuts: { ...defaultShortcuts(), search: 'Ctrl+K' } });
    expect(assignKey(defaultShortcuts(), 'view', '')).toEqual({ ok: true, shortcuts: { ...defaultShortcuts(), view: '' } });
    // Its own key again is fine.
    expect(assignKey(defaultShortcuts(), 'palette', 'T').ok).toBe(true);
  });

  it('refuses a reserved key, or one another action has, saying why', () => {
    expect(assignKey(defaultShortcuts(), 'search', 'Enter')).toEqual({ ok: false, reason: 'Enter 키는 쓸 수 없습니다(화면 이동·열기·닫기·되돌리기에 씀).' });
    expect(assignKey(defaultShortcuts(), 'search', 'T')).toEqual({ ok: false, reason: 'T 키는 이미 ‘설정 열기 (테마·배경·단축키)’에 씁니다.' });
  });

  it('finds the action of a key, none for no key', () => {
    expect(actionOf(defaultShortcuts(), '/')).toBe('search');
    expect(actionOf(defaultShortcuts(), 'X')).toBeUndefined();
    expect(actionOf({ ...defaultShortcuts(), view: '' }, '')).toBeUndefined();
  });

  it('has distinct, unreserved first keys', () => {
    const keys = SHORTCUT_ACTIONS.map((entry) => entry.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.some(isReserved)).toBe(false);
  });
});
