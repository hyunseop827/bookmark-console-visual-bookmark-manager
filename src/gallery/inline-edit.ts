// Inline editing of a card's name, and the card lock it shares with the tag editor. The field is
// laid over the card's text as a sibling of the card link, so typing and clicking in it never
// follow the link.

export interface InlineEditOptions {
  /** Starting text, all selected. */
  value: string;
  /** Accessible name of the field. */
  label: string;
  /** Class of the form; the field gets `${className}-input`. */
  className: string;
  placeholder?: string;
  /** Element that gets focus back when editing is cancelled (the button that opened the field). */
  returnFocusTo?: HTMLElement | null;
  /** Saves the new text. Called only when the trimmed text differs from the trimmed starting text. */
  commit(value: string): Promise<void>;
  /** Called once when editing ends: after a commit (successful or not) or a cancel. */
  end(result: { committed: boolean; error?: unknown }): void;
}

/**
 * Locks `card` while one of its fields is being edited, and returns the function that unlocks it.
 * Until editing (and saving) ends, the card's buttons are disabled for keyboard and scripts, and
 * CSS takes them and the link out of hit testing (.card--editing), so presses there land on the
 * card itself. Those presses must not take focus from the field (that would save and close it,
 * and a second press of a double click would then reach a button or link again), so their
 * mousedown is cancelled: pressing anywhere on the card except the field (or, for an editor made
 * of several controls, inside it) does nothing, other than what a click handler of the editor
 * itself does.
 */
export function lockCard(card: HTMLElement, field: HTMLElement): () => void {
  const link = card.querySelector<HTMLElement>('.card-link');
  const actions = [...card.querySelectorAll<HTMLButtonElement>('.card-action')];
  card.classList.add('card--editing');
  link?.setAttribute('tabindex', '-1');
  for (const button of actions) button.disabled = true;
  const keepFocus = (event: MouseEvent) => {
    if (!field.contains(event.target as Node | null)) event.preventDefault();
  };
  card.addEventListener('mousedown', keepFocus);
  return () => {
    card.classList.remove('card--editing');
    link?.removeAttribute('tabindex');
    for (const button of actions) button.disabled = false;
    card.removeEventListener('mousedown', keepFocus);
  };
}

/**
 * Opens an inline field on `card`. Enter or leaving the field saves, Escape cancels. While an input
 * method is composing (Korean, Japanese...), Enter and Escape belong to the composition and are
 * ignored here.
 */
export function startInlineEdit(card: HTMLElement, options: InlineEditOptions): void {
  const doc = card.ownerDocument;

  const form = doc.createElement('form');
  form.className = options.className;
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = `${options.className}-input`;
  input.value = options.value;
  input.setAttribute('aria-label', options.label);
  if (options.placeholder) input.placeholder = options.placeholder;
  input.autocomplete = 'off';
  input.spellcheck = false;
  form.append(input);

  const unlock = lockCard(card, input);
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
    const value = input.value.trim();
    let committed = false;
    let error: unknown;
    if (save && value !== options.value.trim()) {
      input.disabled = true;
      try {
        await options.commit(value);
        committed = true;
      } catch (caught) {
        error = caught;
      }
    }
    form.remove();
    unlock();
    if (!save) options.returnFocusTo?.focus();
    options.end({ committed, ...(error !== undefined && { error }) });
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
