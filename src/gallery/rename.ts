// Inline renaming of a card. The field is laid over the card's text as a sibling of the card link,
// so typing and clicking in it never follow the link.

export interface RenameHandlers {
  /** Saves the new title. Called only when the trimmed title differs from the current one. */
  commit(title: string): Promise<void>;
  /** Called once when editing ends: after a commit (successful or not) or a cancel. */
  end(result: { committed: boolean; error?: unknown }): void;
}

/**
 * Opens the rename field on `card`. Enter or leaving the field saves, Escape cancels. The field
 * starts with the bookmark's own title (not the host shown for untitled bookmarks), all selected.
 * While an input method is composing (Korean, Japanese...), Enter and Escape belong to the
 * composition and are ignored here.
 */
export function startRename(card: HTMLElement, currentTitle: string, handlers: RenameHandlers): void {
  const doc = card.ownerDocument;
  const link = card.querySelector<HTMLElement>('.card-link');
  const editButton = card.querySelector<HTMLButtonElement>('.card-edit');

  const form = doc.createElement('form');
  form.className = 'card-rename';
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = 'card-rename-input';
  input.value = currentTitle;
  input.setAttribute('aria-label', '북마크 이름');
  input.autocomplete = 'off';
  input.spellcheck = false;
  form.append(input);

  card.classList.add('card--editing');
  link?.setAttribute('tabindex', '-1');
  // Until editing (and saving) ends, the card's own button is disabled for keyboard and scripts,
  // and CSS takes it and the link out of hit testing (.card--editing), so presses there land on
  // the card itself. Those presses must not take focus from the field (that would save and close
  // it, and a second press of a double click would then reach the button or link again), so
  // their mousedown is cancelled: pressing anywhere on the card except the field does nothing.
  if (editButton) editButton.disabled = true;
  const keepFocus = (event: MouseEvent) => {
    if (event.target !== input) event.preventDefault();
  };
  card.addEventListener('mousedown', keepFocus);
  card.append(form);
  input.focus();
  input.select();

  let composing = false;
  input.addEventListener('compositionstart', () => (composing = true));
  input.addEventListener('compositionend', () => (composing = false));

  let finished = false;
  const finish = async (save: boolean) => {
    if (finished) return;
    finished = true;
    const title = input.value.trim();
    let committed = false;
    let error: unknown;
    if (save && title !== currentTitle.trim()) {
      input.disabled = true;
      try {
        await handlers.commit(title);
        committed = true;
      } catch (caught) {
        error = caught;
      }
    }
    form.remove();
    card.classList.remove('card--editing');
    link?.removeAttribute('tabindex');
    if (editButton) editButton.disabled = false;
    card.removeEventListener('mousedown', keepFocus);
    if (!save) editButton?.focus();
    handlers.end({ committed, ...(error !== undefined && { error }) });
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!composing) void finish(true);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !composing && !event.isComposing) {
      event.preventDefault();
      void finish(false);
    }
  });
  input.addEventListener('blur', () => void finish(true));
}
