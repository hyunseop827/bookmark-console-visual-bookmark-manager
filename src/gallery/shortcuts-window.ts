// The shortcuts window: first Chrome's own keys, for any tab (049: the one that opens the gallery, and
// 078's that bookmarks the page): what they are now, or 정해지지 않음, how to set the gallery's, and a
// button to Chrome's settings; then each action's key on this page, which the user can press anew (or
// take away, or go back to the first keys), and, folded, the keys that cannot change. It also runs the
// shortcuts on the page.
import {
  FIXED_KEYS,
  SHORTCUTS_KEY,
  SHORTCUT_ACTIONS,
  actionOf,
  assignKey,
  defaultShortcuts,
  isUndoKey,
  keyName,
  readShortcuts,
  saveShortcuts,
  showKey,
  type ShortcutAction,
  type Shortcuts,
} from './shortcuts';
import { t } from './i18n';

interface ShortcutHooks {
  /** Runs `action`. */
  run: (action: ShortcutAction) => void;
  /** Ctrl+Z or ⌘Z (080): undoes the last change. */
  undo: () => void;
  /**
   * Whether `field`, focused, has text of its own to undo (080): not the search field focus was put in
   * after a change, with nothing typed since; the keys undo that change from there too.
   */
  typedIn: (field: Element) => boolean;
  /** False while the page should not take shortcuts (a field is being edited). */
  ready: () => boolean;
}

/** True when a key press belongs to what has focus: typing in a field, or a menu. */
function typingIn(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]') !== null;
}

/**
 * Chrome's keys for any tab (manifest commands), as the window lists them: the toolbar button's opens
 * the gallery, `quick-add` bookmarks the page (078, background/quick-add.ts).
 */
const CHROME_COMMANDS = [
  { name: '_execute_action', label: () => t('shortcuts.openGallery') },
  { name: 'quick-add', label: () => t('shortcuts.quickAdd') },
] as const;

/** The key Chrome runs command `name` with (manifest commands), '' when there is none. */
async function commandKey(name: string): Promise<string> {
  try {
    const commands = await chrome.commands.getAll();
    return commands.find((command) => command.name === name)?.shortcut ?? '';
  } catch {
    return '';
  }
}

/** The key Chrome opens the gallery with (the toolbar button's command), '' when there is none. */
export function openGalleryKey(): Promise<string> {
  return commandKey('_execute_action');
}

export function startShortcuts(hooks: ShortcutHooks): { open: () => void } {
  const dialog = document.getElementById('shortcuts-dialog') as HTMLDialogElement;
  const list = document.getElementById('shortcuts-list')!;
  const fixed = document.getElementById('shortcuts-fixed')!;
  const status = document.getElementById('shortcuts-status')!;
  let shortcuts: Shortcuts = readShortcuts();
  /** The action waiting for its new key, while one is. */
  let capturing: ShortcutAction | undefined;

  /**
   * The key guide: moving and opening, then the shortcuts that have keys. It shows at the bottom of
   * the dock (055), and along the bottom of the page where there is no dock (the style sheet shows one).
   */
  const legends = ['dock-keys', 'key-legend'].map((id) => document.getElementById(id)).filter((legend) => legend !== null);
  const renderLegend = () => {
    const entry = (keys: string[], label: string) => {
      const item = document.createElement('span');
      item.className = 'key-legend-item';
      for (const key of keys) {
        const kbd = document.createElement('kbd');
        kbd.textContent = key;
        item.append(kbd, ' ');
      }
      const name = document.createElement('span');
      name.className = 'key-legend-label';
      name.textContent = label;
      item.append(name);
      item.title = `${keys.join(' ')} ${label}`;
      return item;
    };
    for (const legend of legends) {
      const shown = SHORTCUT_ACTIONS.filter(({ action }) => shortcuts[action] !== '').map(({ action, legend: label }) => entry([showKey(shortcuts[action])], label));
      legend.replaceChildren(entry(['⏎'], t('legend.open')), entry(['←', '↑', '↓', '→'], t('legend.move')), ...shown, entry(['Esc'], t('legend.close')));
    }
    fitDockKeys(true);
  };

  /**
   * In the dock's two columns, an item too long for one (a long shortcut) takes the whole row (055),
   * measured again when the dock's width changes (it shows only in a wide window).
   */
  const dockKeys = document.getElementById('dock-keys');
  let fittedWidth = -1;
  const fitDockKeys = (again = false) => {
    if (!dockKeys) return;
    // Hidden (no dock in a narrow window): measured once it shows again, whatever its width then.
    if (dockKeys.clientWidth === 0) {
      fittedWidth = -1;
      return;
    }
    if (!again && dockKeys.clientWidth === fittedWidth) return;
    fittedWidth = dockKeys.clientWidth;
    const items = [...dockKeys.children] as HTMLElement[];
    for (const item of items) item.classList.remove('key-legend-item--wide');
    // Too long: the item overflows, or its name is cut short (it gives up its width first).
    const over = (element: Element | null) => element !== null && element.scrollWidth > element.clientWidth + 1;
    const long = items.filter((item) => over(item) || over(item.querySelector('.key-legend-label')));
    for (const item of long) item.classList.add('key-legend-item--wide');
  };
  if (dockKeys) new ResizeObserver(() => fitDockKeys()).observe(dockKeys);

  const render = () => {
    renderLegend();
    list.replaceChildren(
      ...SHORTCUT_ACTIONS.map(({ action, label }) => {
        const row = document.createElement('tr');
        row.dataset.action = action;
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = label;
        const key = document.createElement('td');
        const kbd = document.createElement('kbd');
        kbd.className = 'shortcut-key';
        kbd.textContent = capturing === action ? t('shortcuts.waiting') : showKey(shortcuts[action]);
        key.append(kbd);
        const buttons = document.createElement('td');
        buttons.className = 'shortcut-buttons';
        const change = document.createElement('button');
        change.type = 'button';
        change.className = 'shortcut-change';
        change.textContent = capturing === action ? t('common.cancel') : t('shortcuts.change');
        change.setAttribute('aria-label', t(capturing === action ? 'shortcuts.cancelLabel' : 'shortcuts.changeLabel', { action: label }));
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'shortcut-clear';
        clear.textContent = t('shortcuts.clear');
        clear.setAttribute('aria-label', t('shortcuts.clearLabel', { action: label }));
        clear.disabled = shortcuts[action] === '';
        buttons.append(change, clear);
        row.append(name, key, buttons);
        return row;
      }),
    );
  };

  const set = (next: Shortcuts, message: string) => {
    shortcuts = next;
    saveShortcuts(shortcuts);
    status.textContent = message;
    render();
  };

  const stopCapture = (focusAction?: ShortcutAction) => {
    const action = capturing;
    capturing = undefined;
    render();
    const target = focusAction ?? action;
    if (target) list.querySelector<HTMLElement>(`tr[data-action="${target}"] .shortcut-change`)?.focus();
  };

  list.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest('button');
    const action = button?.closest<HTMLElement>('tr')?.dataset.action as ShortcutAction | undefined;
    if (!button || !action) return;
    const label = SHORTCUT_ACTIONS.find((entry) => entry.action === action)!.label;
    if (button.classList.contains('shortcut-clear')) {
      capturing = undefined;
      set({ ...shortcuts, [action]: '' }, t('shortcuts.cleared', { action: label }));
      list.querySelector<HTMLElement>(`tr[data-action="${action}"] .shortcut-change`)?.focus();
      return;
    }
    if (capturing === action) {
      status.textContent = '';
      stopCapture();
      return;
    }
    capturing = action;
    status.textContent = t('shortcuts.press', { action: label });
    render();
    list.querySelector<HTMLElement>(`tr[data-action="${action}"] .shortcut-change`)?.focus();
  });

  // While waiting for a key, the next press is the new key (Esc cancels, and does not close the window).
  dialog.addEventListener(
    'keydown',
    (event) => {
      if (!capturing) return;
      if (event.key === 'Tab') {
        // Leaving the button cancels waiting, so Tab still moves.
        status.textContent = '';
        capturing = undefined;
        render();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') {
        status.textContent = t('shortcuts.unchanged');
        stopCapture();
        return;
      }
      const name = keyName(event);
      if (name === undefined) return; // a modifier alone: wait for the key with it
      const action = capturing;
      const label = SHORTCUT_ACTIONS.find((entry) => entry.action === action)!.label;
      const result = assignKey(shortcuts, action, name);
      capturing = undefined;
      if (result.ok) set(result.shortcuts, t('shortcuts.changed', { action: label, key: showKey(name) }));
      else {
        status.textContent = result.reason;
        render();
      }
      stopCapture(action);
    },
    true,
  );

  fixed.replaceChildren(
    ...FIXED_KEYS.flatMap(({ keys, label }) => {
      const term = document.createElement('dt');
      const kbd = document.createElement('kbd');
      kbd.className = 'shortcut-key';
      kbd.textContent = keys;
      term.append(kbd);
      const description = document.createElement('dd');
      description.textContent = label;
      return [term, description];
    }),
  );

  document.getElementById('shortcuts-reset')!.addEventListener('click', () => {
    capturing = undefined;
    set(defaultShortcuts(), t('shortcuts.resetDone'));
  });
  document.getElementById('shortcuts-close')!.addEventListener('click', () => dialog.close());
  document.getElementById('shortcuts-chrome')!.addEventListener('click', () => {
    void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
  });
  // Chrome's keys for any tab, each shown or 정해지지 않음 (078), and the steps to set the one that
  // opens the gallery while it has none (049).
  const chromeKeys = document.getElementById('shortcuts-chrome-keys')!;
  const openState = document.getElementById('shortcuts-open-state')!;
  const openSteps = document.getElementById('shortcuts-open-steps')!;
  const showOpenKey = async () => {
    const keys = await Promise.all(CHROME_COMMANDS.map(({ name }) => commandKey(name)));
    chromeKeys.replaceChildren(
      ...CHROME_COMMANDS.map(({ name, label }, index) => {
        const row = document.createElement('tr');
        row.dataset.command = name;
        const head = document.createElement('th');
        head.scope = 'row';
        head.textContent = label();
        const cell = document.createElement('td');
        const key = keys[index]!;
        const shown = document.createElement(key === '' ? 'span' : 'kbd');
        shown.className = key === '' ? 'shortcut-unset' : 'shortcut-key';
        shown.textContent = key === '' ? t('shortcuts.unset') : key;
        cell.append(shown);
        row.append(head, cell);
        return row;
      }),
    );
    const galleryKey = keys[0]!;
    openState.textContent = t(galleryKey === '' ? 'shortcuts.noKey' : 'shortcuts.keysNote');
    openSteps.hidden = galleryKey !== '';
  };
  // Back from Chrome's settings tab: show the key just set.
  window.addEventListener('focus', () => {
    if (dialog.open) void showOpenKey();
  });
  document.addEventListener('visibilitychange', () => {
    if (dialog.open && document.visibilityState === 'visible') void showOpenKey();
  });
  dialog.addEventListener('close', () => {
    capturing = undefined;
    status.textContent = '';
    render();
    // Opened from the settings panel, which is closed now: focus goes to the 설정 button (051).
    setTimeout(() => {
      const active = document.activeElement as HTMLElement | null;
      if (!active || active === document.body || active.closest('[hidden]')) document.getElementById('palette-button')?.focus();
    });
  });

  const open = () => {
    if (dialog.open) return;
    shortcuts = readShortcuts();
    render();
    void showOpenKey();
    dialog.showModal();
    list.querySelector<HTMLElement>('.shortcut-change')?.focus();
  };
  document.getElementById('shortcuts-button')!.addEventListener('click', open);

  // The shortcuts themselves: not while typing, while a window (dialog) is open, or while editing.
  document.addEventListener('keydown', (event) => {
    const undoing = isUndoKey(event);
    const typing = typingIn(event.target) && !(undoing && !hooks.typedIn(event.target as Element));
    if (event.defaultPrevented || event.repeat || typing || !hooks.ready()) return;
    if (document.querySelector('dialog[open]:modal')) return;
    if (undoing) {
      event.preventDefault();
      hooks.undo();
      return;
    }
    const name = keyName(event);
    const action = name === undefined ? undefined : actionOf(shortcuts, name);
    if (!action) return;
    event.preventDefault();
    hooks.run(action);
  });
  // Another gallery tab changed the keys: use them here too.
  window.addEventListener('storage', (event) => {
    if (event.key !== SHORTCUTS_KEY && event.key !== null) return;
    shortcuts = readShortcuts();
    if (!capturing) render();
  });
  render();
  return { open };
}
