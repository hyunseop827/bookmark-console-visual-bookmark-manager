// The backup windows (073). 백업, from the settings: the five parts (backup.ts), each with how much of it
// this extension keeps now, all chosen when it opens; 내보내기 saves the chosen ones to a file, and
// 파일에서 가져오기 opens one. Then 가져오기: the parts that file has, each with how much of it the file
// has, all chosen; 가져오기 imports the chosen ones (the page opens again).
import { BACKUP_PARTS, isBackupPart, parseBackupText, partCounts, type BackupPart, type ParsedBackup } from './backup';
import { locale, num, t } from './i18n';
import type { MessageKey } from './messages';

export interface BackupWindowHooks {
  /** How much of each part this extension keeps now. */
  counts(): Promise<Record<BackupPart, number>>;
  /** Saves `parts` to a file (the page says how it went). */
  exportParts(parts: ReadonlySet<BackupPart>): Promise<void>;
  /** Imports `parts` of `backup` (the page opens again, or says what went wrong). */
  importParts(backup: ParsedBackup, parts: ReadonlySet<BackupPart>): Promise<void>;
  /** Says `message` on the page's status line. */
  say(message: string, kind?: 'info' | 'error'): void;
}

/**
 * The largest file read (079). A JavaScript string holds about 537 million characters, so a larger file
 * could not be read as text, and 내보내기 cannot make one.
 */
const MAX_BACKUP_BYTES = 512 * 1024 * 1024;

/** What each part's box says it holds. */
const COUNT_KEYS: Record<BackupPart, MessageKey> = {
  tags: 'backup.tagsCount',
  thumbnails: 'backup.thumbnailsCount',
  folders: 'backup.foldersCount',
  photos: 'backup.photosCount',
  settings: 'backup.settingsCount',
};

/** The parts whose boxes are ticked. */
function chosen(boxes: readonly HTMLInputElement[]): Set<BackupPart> {
  return new Set(boxes.filter((box) => box.checked).map((box) => box.value).filter(isBackupPart));
}

/** Writes how much each part holds under its name in `dialog`. */
function showCounts(dialog: HTMLElement, counts: Record<BackupPart, number> | undefined): void {
  for (const part of BACKUP_PARTS) {
    const note = dialog.querySelector<HTMLElement>(`[data-count="${part}"]`);
    if (note) note.textContent = counts === undefined ? '' : t(COUNT_KEYS[part], { n: num(counts[part]) });
  }
}

/** Enter on a box ticks it, as Space does, instead of sending the form (as the reset window, 066). */
function enterTicks(event: KeyboardEvent): void {
  const box = event.target;
  if (event.key !== 'Enter' || !(box instanceof HTMLInputElement) || box.type !== 'checkbox') return;
  event.preventDefault();
  box.click();
}

export function startBackupWindow(hooks: BackupWindowHooks): void {
  const dialog = document.getElementById('backup-dialog') as HTMLDialogElement;
  const boxes = [...dialog.querySelectorAll<HTMLInputElement>('input[name="part"]')];
  const exportButton = dialog.querySelector<HTMLButtonElement>('.backup-export')!;
  const importButton = dialog.querySelector<HTMLButtonElement>('.backup-import')!;
  const fileInput = document.getElementById('backup-file') as HTMLInputElement;
  const importDialog = document.getElementById('import-dialog') as HTMLDialogElement;
  const importBoxes = [...importDialog.querySelectorAll<HTMLInputElement>('input[name="part"]')];
  const importGo = importDialog.querySelector<HTMLButtonElement>('.import-go')!;
  const importFrom = document.getElementById('import-from')!;
  /** The backup read from the file chosen, while 가져오기 is open. */
  let pending: ParsedBackup | undefined;
  /** Counts asked for when 백업 opened; an older answer arriving late is not shown. */
  let counting = 0;

  async function open(): Promise<void> {
    for (const box of boxes) box.checked = true;
    exportButton.disabled = false;
    dialog.returnValue = '';
    showCounts(dialog, undefined);
    dialog.showModal();
    const asked = ++counting;
    try {
      const counts = await hooks.counts();
      if (asked === counting) showCounts(dialog, counts);
    } catch {
      // Without the counts, the parts still show by name.
    }
  }

  /** Reads the file chosen: 가져오기 for a backup, else why not. */
  async function read(file: File): Promise<void> {
    if (file.size > MAX_BACKUP_BYTES) {
      dialog.close();
      hooks.say(t('backup.tooBig'), 'error');
      return;
    }
    let text: string | undefined;
    try {
      text = await file.text();
    } catch {
      text = undefined;
    }
    const result = text === undefined ? ({ ok: false, reason: 'notBackup' } as const) : parseBackupText(text);
    dialog.close();
    if (!result.ok) {
      hooks.say(t(result.reason === 'newer' ? 'backup.newer' : 'backup.notBackup'), 'error');
      return;
    }
    const present = BACKUP_PARTS.filter((part) => result.backup.data[part] !== undefined);
    if (present.length === 0) {
      hooks.say(t('backup.empty'), 'error');
      return;
    }
    pending = result.backup;
    for (const box of importBoxes) {
      const has = isBackupPart(box.value) && present.includes(box.value);
      box.checked = has;
      box.closest('label')!.hidden = !has;
    }
    showCounts(importDialog, partCounts(result.backup.data));
    const made = result.backup.exportedAt;
    importFrom.textContent = made ? t('import.from', { date: made.toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' }) }) : '';
    importFrom.hidden = made === undefined;
    importGo.disabled = false;
    importDialog.returnValue = '';
    importDialog.showModal();
  }

  dialog.addEventListener('change', () => (exportButton.disabled = !boxes.some((box) => box.checked)));
  dialog.addEventListener('keydown', enterTicks);
  dialog.addEventListener('close', () => {
    const parts = chosen(boxes);
    if (dialog.returnValue === 'export' && parts.size > 0) void hooks.exportParts(parts);
  });
  // The window stays while the file is chosen (and when none is).
  importButton.addEventListener('click', (event) => {
    event.preventDefault();
    fileInput.value = '';
    fileInput.click();
  });
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) void read(file);
  });

  importDialog.addEventListener('change', () => (importGo.disabled = !importBoxes.some((box) => box.checked)));
  importDialog.addEventListener('keydown', enterTicks);
  importDialog.addEventListener('close', () => {
    const backup = pending;
    pending = undefined;
    const parts = chosen(importBoxes);
    if (importDialog.returnValue === 'import' && backup && parts.size > 0) void hooks.importParts(backup, parts);
  });

  document.getElementById('backup-button')!.addEventListener('click', () => void open());
}
