// Tag editing on a card: one bordered box holding the card's tags as "#tag ×" chips followed by a
// borderless field, laid over the card's text like the rename field. Space, a comma or Enter turns
// the typed text into a chip, Backspace in the empty field marks the last chip and a second one
// removes it, × removes its chip, and every change is saved at once. A bookmark takes up to
// MAX_TAGS tags of up to MAX_TAG_LENGTH characters: a longer word stays in the field to be fixed,
// tags beyond MAX_TAGS are dropped, and a bubble above the box says why. There is nothing to
// cancel: Enter in the empty field, Escape and leaving the field all close the editor, keeping any
// text still in the field as tags (when they fit).
import { MAX_TAG_LENGTH, MAX_TAGS, isTooLong, uniqueTags } from '../storage/metadata-store';
import { lockCard } from './inline-edit';
import { splitTypedTags, tagOfWord, tagWords } from './tags';

/** How long a warning bubble stays visible. */
const WARNING_MS = 3000;

/** Keys usually held for a shortcut; pressing them keeps the last chip marked. */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta']);

export interface TagEditOptions {
  /** The card's current tags. */
  tags: readonly string[];
  /** Element that gets focus back when the editor is closed with Escape (the button that opened it). */
  returnFocusTo?: HTMLElement | null;
  /** Saves the card's tags. Called after each change, only when the tags differ. */
  save(tags: string[]): void;
  /** Called once when the editor closes; `committed` is true when any change was saved. */
  end(result: { committed: boolean }): void;
}

export function startTagEdit(card: HTMLElement, options: TagEditOptions): void {
  const doc = card.ownerDocument;
  let tags = [...options.tags];
  let committed = false;
  /** The last chip is marked by a first Backspace; a second one removes it. */
  let marked = false;

  const form = doc.createElement('form');
  form.className = 'card-tags-form';
  const field = doc.createElement('div');
  field.className = 'card-tags-form-field';
  const list = doc.createElement('ul');
  list.className = 'card-tags-form-chips';
  list.setAttribute('aria-label', '태그');
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = 'card-tags-form-input';
  input.setAttribute(
    'aria-label',
    `태그 추가 (스페이스·쉼표·Enter로 붙임, 빈 칸에서 Backspace를 두 번 누르면 마지막 태그 삭제, ${MAX_TAGS}개·${MAX_TAG_LENGTH}자까지)`,
  );
  input.placeholder = '태그 입력';
  input.autocomplete = 'off';
  input.spellcheck = false;
  field.append(list, input);
  form.append(field);

  // The bubble sits on the card above the box (outside the form, whose scrolling would clip it).
  const bubble = doc.createElement('p');
  bubble.className = 'card-tags-bubble';
  bubble.setAttribute('role', 'status');
  bubble.hidden = true;
  let warningTimer: ReturnType<typeof setTimeout> | undefined;
  const hideWarning = () => {
    bubble.hidden = true;
    bubble.textContent = '';
    field.classList.remove('card-tags-form-field--warning');
  };
  /** Puts the bubble just above the box (which grows upward from the card's bottom), inside the card. */
  const placeBubble = () => {
    if (bubble.hidden) return;
    const above = form.offsetHeight + 6;
    bubble.style.bottom = `${Math.max(0, Math.min(above, card.clientHeight - bubble.offsetHeight - 4))}px`;
  };
  /** Shows `message` in the bubble and turns the box's border red, for WARNING_MS. */
  const warn = (message: string) => {
    bubble.textContent = message;
    bubble.hidden = false;
    placeBubble();
    // Restart the shake when a warning follows another.
    field.classList.remove('card-tags-form-field--warning');
    void field.offsetWidth;
    field.classList.add('card-tags-form-field--warning');
    clearTimeout(warningTimer);
    warningTimer = setTimeout(hideWarning, WARNING_MS);
  };

  const drawChips = () => {
    list.replaceChildren(
      ...tags.map((tag, index) => {
        const chip = doc.createElement('li');
        chip.className = 'card-tags-form-chip';
        chip.title = `#${tag}`;
        const name = doc.createElement('span');
        name.textContent = `#${tag}`;
        // Out of the tab order: focusing it would close the editor. Backspace removes tags by keyboard.
        const remove = doc.createElement('button');
        remove.type = 'button';
        remove.className = 'card-tags-form-remove';
        remove.tabIndex = -1;
        remove.dataset.index = String(index);
        remove.setAttribute('aria-label', `태그 삭제: ${tag}`);
        remove.textContent = '×';
        chip.append(name, remove);
        return chip;
      }),
    );
  };

  const mark = (on: boolean) => {
    if (marked === on) return;
    marked = on;
    const last = list.lastElementChild;
    last?.classList.toggle('card-tags-form-chip--marked', on);
    if (on) last?.setAttribute('aria-current', 'true');
    else last?.removeAttribute('aria-current');
  };
  const setTags = (next: string[]) => {
    mark(false);
    if (next.join('\n') === tags.join('\n')) return;
    tags = next;
    committed = true;
    drawChips();
    // The box may have grown or shrunk under a bubble still showing.
    placeBubble();
    options.save(tags);
  };
  /**
   * Adds the tags of typed words after the chips. Words whose tag is longer than MAX_TAG_LENGTH are
   * returned (as typed) to stay in the field and be fixed; tags beyond MAX_TAGS are dropped. With
   * `notify`, the bubble says why.
   */
  const addWords = (words: readonly string[], notify: boolean): string[] => {
    if (words.length === 0) return [];
    const tooLong = words.filter((word) => isTooLong(tagOfWord(word)));
    const fitting = words.filter((word) => !isTooLong(tagOfWord(word))).map(tagOfWord);
    const all = uniqueTags([...tags, ...fitting]);
    // Chips first: the bubble is placed from the box's new height.
    setTags(all.slice(0, MAX_TAGS));
    if (notify && tooLong.length > 0) warn(`태그는 ${MAX_TAG_LENGTH}자까지 붙일 수 있습니다.`);
    else if (notify && all.length > MAX_TAGS) warn(`태그는 ${MAX_TAGS}개까지 붙일 수 있습니다.`);
    return tooLong;
  };
  /** Turns the words before the field's last separator into chips. */
  const takeTyped = () => {
    const { words, rest } = splitTypedTags(input.value);
    if (rest === input.value) return;
    input.value = [...addWords(words, true), rest].filter(Boolean).join(' ');
  };

  drawChips();
  const unlock = lockCard(card, input);
  card.append(form, bubble);
  input.focus();

  // While an input method is composing (Korean, Japanese...), a space or comma ends the
  // composition; the text is split once the composition has ended.
  let composing = false;
  input.addEventListener('compositionstart', () => {
    composing = true;
    mark(false);
  });
  input.addEventListener('compositionend', () => {
    composing = false;
    takeTyped();
  });
  input.addEventListener('input', (event) => {
    mark(false);
    if (!composing && !(event as InputEvent).isComposing) takeTyped();
  });

  let finished = false;
  const finish = (returnFocus: boolean) => {
    if (finished) return;
    finished = true;
    clearTimeout(warningTimer);
    addWords(tagWords(input.value), false);
    form.remove();
    bubble.remove();
    unlock();
    if (returnFocus) options.returnFocusTo?.focus();
    options.end({ committed });
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (composing) return;
    if (input.value.trim() === '') {
      finish(false);
      return;
    }
    input.value = addWords(tagWords(input.value), true).join(' ');
  });
  input.addEventListener('keydown', (event) => {
    if (composing || event.isComposing) return;
    if (event.key === 'Backspace' && input.value === '' && tags.length > 0) {
      event.preventDefault();
      // A held key repeats; it only marks, so holding Backspace to clear the text stops at the chips.
      if (marked && !event.repeat) setTags(tags.slice(0, -1));
      else mark(true);
      return;
    }
    if (!MODIFIER_KEYS.has(event.key)) mark(false);
    if (event.key === 'Escape') {
      event.preventDefault();
      finish(true);
    }
  });
  list.addEventListener('click', (event) => {
    const index = (event.target as Element | null)?.closest<HTMLElement>('.card-tags-form-remove')?.dataset.index;
    if (index === undefined) return;
    setTags(tags.filter((_, i) => i !== Number(index)));
    input.focus();
  });
  input.addEventListener('blur', () => finish(false));
}
