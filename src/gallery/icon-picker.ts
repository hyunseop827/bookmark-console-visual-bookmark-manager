// The folder icon picker: a grid of emoji laid over the folder tile, like the rename field. The
// first cell (📁) means no icon. Pressing a cell (or Enter or Space on it) saves that icon and
// closes the picker; Escape and leaving the picker close it without a change. The arrow keys, Home
// and End move between the cells.
import { lockCard } from './inline-edit';
import { DEFAULT_FOLDER_ICON, ICON_CHOICES } from './folder-icon';

/** Cells per row; the CSS grid takes it from --columns. */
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

export function startIconPicker(card: HTMLElement, options: IconPickerOptions): void {
  const doc = card.ownerDocument;
  const picker = doc.createElement('div');
  picker.className = 'folder-icon-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', '폴더 아이콘 고르기');
  picker.style.setProperty('--columns', String(COLUMNS));

  const choices = [{ icon: undefined, label: '없음' }, ...ICON_CHOICES];
  const cells = choices.map(({ icon, label }) => {
    const cell = doc.createElement('button');
    cell.type = 'button';
    cell.className = 'folder-icon-choice';
    cell.dataset.icon = icon ?? '';
    cell.title = icon === undefined ? `${label} (기본 ${DEFAULT_FOLDER_ICON})` : label;
    cell.setAttribute('aria-label', cell.title);
    cell.setAttribute('aria-pressed', String(icon === options.current));
    cell.textContent = icon ?? DEFAULT_FOLDER_ICON;
    cell.tabIndex = -1;
    return cell;
  });
  picker.append(...cells);

  const focusCell = (index: number) => {
    const cell = cells[Math.max(0, Math.min(cells.length - 1, index))]!;
    for (const other of cells) other.tabIndex = other === cell ? 0 : -1;
    cell.focus();
  };

  const unlock = lockCard(card, picker);
  card.append(picker);
  focusCell(Math.max(0, choices.findIndex(({ icon }) => icon === options.current)));

  let finished = false;
  /** Closes the picker, saving `choice` first unless it is null (closed without a choice). */
  const finish = async (choice: string | undefined | null, returnFocus: boolean) => {
    if (finished) return;
    finished = true;
    let committed = false;
    let error: unknown;
    if (choice !== null && choice !== options.current) {
      for (const cell of cells) cell.disabled = true;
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

  picker.addEventListener('click', (event) => {
    const cell = (event.target as Element | null)?.closest<HTMLButtonElement>('.folder-icon-choice');
    if (cell) void finish(cell.dataset.icon || undefined, true);
  });
  picker.addEventListener('keydown', (event) => {
    const index = cells.indexOf(event.target as HTMLButtonElement);
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - COLUMNS,
      ArrowDown: index + COLUMNS,
      Home: 0,
      End: cells.length - 1,
    };
    if (event.key === 'Escape') {
      event.preventDefault();
      void finish(null, true);
    } else if (event.key in moves && index >= 0) {
      event.preventDefault();
      // Up and down stop at the first and last rows instead of wrapping.
      const next = moves[event.key]!;
      if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && (next < 0 || next >= cells.length)) return;
      focusCell(next);
    }
  });
  picker.addEventListener('focusout', (event) => {
    if (!picker.contains(event.relatedTarget as Node | null)) void finish(null, false);
  });
}
