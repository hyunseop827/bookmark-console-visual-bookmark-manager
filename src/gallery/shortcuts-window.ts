// The shortcuts window: first the key that opens the gallery from anywhere (Chrome's own setting,
// 049: what it is now, or how to set one, and a button to Chrome's settings), then each action's key
// on this page, which the user can press anew (or take away, or go back to the first keys), and,
// folded, the keys that cannot change. It also runs the shortcuts on the page.
import {
  FIXED_KEYS,
  SHORTCUTS_KEY,
  SHORTCUT_ACTIONS,
  actionOf,
  assignKey,
  defaultShortcuts,
  keyName,
  readShortcuts,
  saveShortcuts,
  showKey,
  type ShortcutAction,
  type Shortcuts,
} from './shortcuts';
import { t } from './i18n';

export interface ShortcutHooks {
  /** Runs `action`. */
  run: (action: ShortcutAction) => void;
  /** False while the page should not take shortcuts (a field is being edited). */
  ready: () => boolean;
}

/** True when a key press belongs to what has focus: typing in a field, or a menu. */
function typingIn(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]') !== null;
}

/** The key Chrome opens the gallery with (the toolbar button's command), '' when there is none. */
export async function openGalleryKey(): Promise<string> {
  try {
    const commands = await chrome.commands.getAll();
    return commands.find((command) => command.name === '_execute_action')?.shortcut ?? '';
  } catch {
    return '';
  }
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
  // The key that opens the gallery from anywhere: shown, or the steps to set one (049).
  const openState = document.getElementById('shortcuts-open-state')!;
  const openSteps = document.getElementById('shortcuts-open-steps')!;
  const showOpenKey = async () => {
    const key = await openGalleryKey();
    openState.replaceChildren();
    if (key !== '') {
      const kbd = document.createElement('kbd');
      kbd.className = 'shortcut-key';
      kbd.textContent = key;
      openState.append(t('shortcuts.keyNow'), kbd, t('shortcuts.keyNowAfter'));
    } else {
      openState.textContent = t('shortcuts.noKey');
    }
    openSteps.hidden = key !== '';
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
    if (event.defaultPrevented || event.repeat || typingIn(event.target) || !hooks.ready()) return;
    if (document.querySelector('dialog[open]:modal')) return;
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
