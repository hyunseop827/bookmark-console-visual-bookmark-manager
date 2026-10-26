// The folder icon picker, laid over the folder tile like the rename field: a row of category tabs,
// each shown by its symbol alone, the emoji of the chosen category in a grid, and below them a 📁
// button for no icon and a field that takes any emoji typed or pasted (the OS emoji keyboard
// included). Pressing an emoji or 📁 (or Enter or Space on it), or Enter in the field, saves and
// closes the picker; Escape and leaving the picker close it without a change. The arrow keys, Home
// and End move between the tabs and between the emoji.
import { trimBlank } from './bookmarks';
import { DEFAULT_FOLDER_ICON, ICON_CATEGORIES, typedIcon } from './folder-icon';
import { lockCard } from './inline-edit';

/** Emoji per grid row; the CSS grid takes it from --columns. */
const COLUMNS = 7;

export interface IconPickerOptions {
  /** The folder's icon, or undefined when it has none. */
  current: string | undefined;
  /** Element that gets focus back after a choice or Escape (the button that opened the picker). */
  returnFocusTo?: HTMLElement | null;
  /** Saves the chosen icon (undefined: none). Called only when it differs from `current`. */
  choose(icon: string | undefined): Promise<void>;
  /** Called once when the picker closes: after a choice (saved or not) or without one. */
  end(result: { committed: boolean; error?: unknown }): void;
}

/** Makes `item` the one of `items` in the tab order, and focuses it. */
function rove(items: readonly HTMLElement[], index: number): void {
  const item = items[Math.max(0, Math.min(items.length - 1, index))];
  if (!item) return;
  for (const other of items) other.tabIndex = other === item ? 0 : -1;
  item.focus();
}

export function startIconPicker(card: HTMLElement, options: IconPickerOptions): void {
  const doc = card.ownerDocument;
  const picker = doc.createElement('div');
  picker.className = 'folder-icon-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', '폴더 아이콘 고르기');

  const tabList = doc.createElement('div');
  tabList.className = 'folder-icon-tabs';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', '아이콘 분류');
  const tabs = ICON_CATEGORIES.map(({ symbol, label }) => {
    const tab = doc.createElement('button');
    tab.type = 'button';
    tab.className = 'folder-icon-tab';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'folder-icon-grid');
    tab.setAttribute('aria-label', label);
    tab.title = label;
    tab.textContent = symbol;
    tab.tabIndex = -1;
    return tab;
  });
  tabList.append(...tabs);

  const grid = doc.createElement('div');
  grid.id = 'folder-icon-grid';
  grid.className = 'folder-icon-grid';
  grid.setAttribute('role', 'tabpanel');
  grid.style.setProperty('--columns', String(COLUMNS));
  let cells: HTMLButtonElement[] = [];

  const own = doc.createElement('form');
  own.className = 'folder-icon-own';
  const none = doc.createElement('button');
  none.type = 'button';
  none.className = 'folder-icon-none';
  none.title = `없음 (기본 ${DEFAULT_FOLDER_ICON})`;
  none.setAttribute('aria-label', none.title);
  none.setAttribute('aria-pressed', String(options.current === undefined));
  none.textContent = DEFAULT_FOLDER_ICON;
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = 'folder-icon-input';
  input.placeholder = '직접 입력';
  input.setAttribute('aria-label', '이모지 직접 입력 (Enter로 적용)');
  input.autocomplete = 'off';
  input.spellcheck = false;
  own.append(none, input);

  const warning = doc.createElement('p');
  warning.className = 'folder-icon-warning';
  warning.setAttribute('role', 'status');
  warning.hidden = true;

  picker.append(tabList, grid, own, warning);

  /** Shows the emoji of category `index` and marks its tab as the selected one. */
  const showCategory = (index: number) => {
    const category = ICON_CATEGORIES[index]!;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    grid.setAttribute('aria-label', category.label);
    cells = category.icons.map(({ icon, label }) => {
      const cell = doc.createElement('button');
      cell.type = 'button';
      cell.className = 'folder-icon-choice';
      cell.dataset.icon = icon;
      cell.title = label;
      cell.setAttribute('aria-label', label);
      cell.setAttribute('aria-pressed', String(icon === options.current));
      cell.textContent = icon;
      cell.tabIndex = -1;
      return cell;
    });
    grid.replaceChildren(...cells);
    const pressed = cells.findIndex((cell) => cell.dataset.icon === options.current);
    cells[Math.max(0, pressed)]!.tabIndex = 0;
  };

  const unlock = lockCard(card, picker);
  card.append(picker);

  // Start where the current icon is: its category and cell, 📁 for none, or the field for an emoji
  // that is in no list.
  const start = ICON_CATEGORIES.findIndex(({ icons }) => icons.some(({ icon }) => icon === options.current));
  showCategory(Math.max(0, start));
  if (start >= 0) {
    cells.find((cell) => cell.dataset.icon === options.current)?.focus();
  } else if (options.current === undefined) {
    none.focus();
  } else {
    input.value = options.current;
    input.focus();
    input.select();
  }

  let finished = false;
  /** Closes the picker, saving `choice` first unless it is null (closed without a choice). */
  const finish = async (choice: string | undefined | null, returnFocus: boolean) => {
    if (finished) return;
    finished = true;
    let committed = false;
    let error: unknown;
    if (choice !== null && choice !== options.current) {
      for (const control of picker.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input')) {
        control.disabled = true;
      }
      try {
        await options.choose(choice);
        committed = true;
      } catch (caught) {
        error = caught;
      }
    }
    picker.remove();
    unlock();
    if (returnFocus) options.returnFocusTo?.focus();
    options.end({ committed, ...(error !== undefined && { error }) });
  };

  tabList.addEventListener('click', (event) => {
    const tab = (event.target as Element | null)?.closest<HTMLButtonElement>('.folder-icon-tab');
    if (tab) showCategory(tabs.indexOf(tab));
  });
  grid.addEventListener('click', (event) => {
    const cell = (event.target as Element | null)?.closest<HTMLButtonElement>('.folder-icon-choice');
    if (cell) void finish(cell.dataset.icon, true);
  });
  none.addEventListener('click', () => void finish(undefined, true));

  let composing = false;
  input.addEventListener('compositionstart', () => (composing = true));
  input.addEventListener('compositionend', () => (composing = false));
  input.addEventListener('input', () => (warning.hidden = true));
  own.addEventListener('submit', (event) => {
    event.preventDefault();
    if (composing || trimBlank(input.value) === '') return;
    const icon = typedIcon(input.value);
    if (icon === undefined) {
      warning.textContent = '이모지 하나만 넣을 수 있습니다.';
      warning.hidden = false;
      return;
    }
    void finish(icon, true);
  });

  picker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (event.target === input && (composing || event.isComposing)) return;
      event.preventDefault();
      void finish(null, true);
      return;
    }
    const tabIndex = tabs.indexOf(event.target as HTMLButtonElement);
    if (tabIndex >= 0) {
      const moves: Record<string, number> = { ArrowLeft: tabIndex - 1, ArrowRight: tabIndex + 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      const next = Math.max(0, Math.min(tabs.length - 1, moves[event.key]!));
      showCategory(next);
      tabs[next]!.focus();
      return;
    }
    const index = cells.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - COLUMNS,
      ArrowDown: index + COLUMNS,
      Home: 0,
      End: cells.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    // Up and down stop at the first and last rows instead of wrapping.
    const next = moves[event.key]!;
    if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && (next < 0 || next >= cells.length)) return;
    rove(cells, next);
  });
  // Presses between the controls (gaps, the warning) would move focus out and close the picker.
  picker.addEventListener('mousedown', (event) => {
    if (!(event.target as Element | null)?.closest('button, input')) event.preventDefault();
  });
  picker.addEventListener('focusout', (event) => {
    if (!picker.contains(event.relatedTarget as Node | null)) void finish(null, false);
  });
}
