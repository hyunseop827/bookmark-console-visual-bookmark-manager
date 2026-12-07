// The thumbnail editor, laid over a bookmark card: a field for an
// image address (Enter or 적용 saves it), 사진 올리기 (a photo kept on this PC), and 자동으로 (back
// to the automatic thumbnail). Escape and leaving the editor close it without a change; leaving the
// page itself (the file chooser opens) does not. A check that fails (empty or bad address, a file
// that is not a usable image) is shown in the editor, which stays open.
import { lockCard } from './inline-edit';
import { PhotoError } from './photo-store';
import { normalizeThumbnailUrl } from '../storage/thumbnail-store';
import { t } from './i18n';

export interface ThumbnailEditorOptions {
  /** The address chosen now (synced), if any. */
  currentUrl: string | undefined;
  /** True when this PC has a photo for the card. */
  hasPhoto: boolean;
  /** Element that gets focus back when the editor closes after a press (the button that opened it). */
  returnFocusTo?: HTMLElement | null;
  /** Saves a checked image address. */
  setUrl(url: string): Promise<void>;
  /** Shrinks and stores a photo; throws PhotoError for a file that cannot be used. */
  setPhoto(file: File): Promise<void>;
  /** Removes the photo and the address. */
  reset(): Promise<void>;
  /** Called once when the editor closes: after a change (saved or not) or without one. */
  end(result: { committed: boolean; error?: unknown }): void;
}

export function startThumbnailEditor(card: HTMLElement, options: ThumbnailEditorOptions): void {
  const doc = card.ownerDocument;
  const editor = doc.createElement('div');
  editor.className = 'card-thumb-editor';
  editor.setAttribute('role', 'group');
  editor.setAttribute('aria-label', t('thumb.editor'));

  const form = doc.createElement('form');
  form.className = 'card-thumb-form';
  // The address is checked here, with the messages of R2, not by the browser's URL validation.
  form.noValidate = true;
  const input = doc.createElement('input');
  input.type = 'url';
  input.className = 'card-thumb-url';
  input.placeholder = 'https://…/image.jpg';
  input.setAttribute('aria-label', t('thumb.url'));
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.value = options.currentUrl ?? '';
  const apply = doc.createElement('button');
  apply.type = 'submit';
  apply.className = 'card-thumb-apply';
  apply.textContent = t('thumb.apply');
  form.append(input, apply);

  const actions = doc.createElement('div');
  actions.className = 'card-thumb-actions';
  const upload = doc.createElement('button');
  upload.type = 'button';
  upload.className = 'card-thumb-upload';
  upload.textContent = t('thumb.upload');
  const file = doc.createElement('input');
  file.type = 'file';
  file.accept = 'image/*';
  file.className = 'card-thumb-file';
  file.hidden = true;
  file.tabIndex = -1;
  const reset = doc.createElement('button');
  reset.type = 'button';
  reset.className = 'card-thumb-reset';
  reset.textContent = t('thumb.auto');
  reset.disabled = !options.hasPhoto && options.currentUrl === undefined;
  actions.append(upload, file, reset);

  const note = doc.createElement('p');
  note.className = 'card-thumb-note';
  note.textContent = t('thumb.note');
  const warning = doc.createElement('p');
  warning.className = 'card-thumb-warning';
  warning.setAttribute('role', 'status');
  warning.hidden = true;

  editor.append(form, actions, note, warning);
  const unlock = lockCard(card, editor);
  card.append(editor);
  input.focus();
  input.select();

  const warn = (message: string) => {
    warning.textContent = message;
    warning.hidden = false;
  };
  const controls = () => editor.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input');
  /** Disables the controls while `work` runs; returns its error, if any. */
  let busy = false;
  let resetAllowed = !reset.disabled;
  const run = async (work: () => Promise<void>): Promise<unknown> => {
    busy = true;
    for (const control of controls()) control.disabled = true;
    try {
      await work();
      return undefined;
    } catch (error) {
      return error ?? new Error('unknown error');
    } finally {
      busy = false;
      for (const control of controls()) control.disabled = false;
      reset.disabled = !resetAllowed;
    }
  };

  let finished = false;
  const finish = (result: { committed: boolean; error?: unknown }, returnFocus: boolean) => {
    if (finished) return;
    finished = true;
    editor.remove();
    unlock();
    if (returnFocus) options.returnFocusTo?.focus();
    options.end(result);
  };
  /** Runs a change; a PhotoError stays in the editor as a warning, anything else closes it. */
  const change = async (work: () => Promise<void>) => {
    warning.hidden = true;
    const error = await run(work);
    if (error instanceof PhotoError) {
      warn(error.message);
      upload.focus();
      return;
    }
    finish(error === undefined ? { committed: true } : { committed: false, error }, true);
  };

  let composing = false;
  input.addEventListener('compositionstart', () => (composing = true));
  input.addEventListener('compositionend', () => (composing = false));
  input.addEventListener('input', () => (warning.hidden = true));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (composing || busy) return;
    const checked = normalizeThumbnailUrl(input.value);
    if (!checked.ok) {
      warn(checked.message);
      return;
    }
    // The same address again: nothing to write, unless a photo hides it (applying removes the photo).
    if (checked.url === options.currentUrl && !options.hasPhoto) {
      finish({ committed: false }, true);
      return;
    }
    void change(() => options.setUrl(checked.url));
  });
  upload.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const chosen = file.files?.[0];
    file.value = '';
    if (chosen) void change(() => options.setPhoto(chosen));
  });
  file.addEventListener('cancel', () => upload.focus());
  reset.addEventListener('click', () => {
    resetAllowed = false;
    void change(() => options.reset());
  });

  editor.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || busy) return;
    if (event.target === input && (composing || event.isComposing)) return;
    event.preventDefault();
    finish({ committed: false }, true);
  });
  // Presses between the controls (gaps, the note) would move focus out and close the editor.
  editor.addEventListener('mousedown', (event) => {
    if (!(event.target as Element | null)?.closest('button, input')) event.preventDefault();
  });
  editor.addEventListener('focusout', (event) => {
    if (busy || editor.contains(event.relatedTarget as Node | null)) return;
    // Focus leaving the page (the file chooser, another window) is not leaving the editor.
    setTimeout(() => {
      if (busy || !doc.hasFocus() || editor.contains(doc.activeElement)) return;
      finish({ committed: false }, false);
    });
  });
}
