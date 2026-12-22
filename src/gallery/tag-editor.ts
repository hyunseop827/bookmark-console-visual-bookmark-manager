// Tag editing on a card: one bordered box holding the card's tags as "#tag ×" chips followed by a
// borderless field, laid over the card's text like the rename field. Space, a comma or Enter turns
// the typed text into a chip, Backspace in the empty field marks the last chip and a second one
// removes it, × removes its chip, and every change is saved at once. A bookmark takes up to
// MAX_TAGS tags of up to MAX_TAG_LENGTH characters: a longer word stays in the field to be fixed,
// tags beyond MAX_TAGS are dropped, and a bubble above the box says why. There is nothing to
// cancel: Enter in the empty field, Escape and leaving the field all close the editor, keeping any
// text still in the field as tags (when they fit). The page shows tags changed elsewhere meanwhile in
// its chips (show: 078 on its own, 079 on a card).
// In the dock (063, a wide window), the editor is drawn there instead of on the card, which keeps
// showing its text: it has a heading and 완료, its bubble is under the box (the suggestions move down
// while it shows), and it closes with 완료, Escape or Enter in the empty field (focus going back to the
// button that opened it) or when focus leaves it.
// On its own (078, startTagField: the quick add's window), there is no card: its bubble is under the
// box as in the dock, the suggestions can come once worked out, and it closes only when the page says
// so, or with Enter in the empty field (the page's 완료); Escape and leaving it are the page's.
import { MAX_TAG_LENGTH, MAX_TAGS, isTooLong, uniqueTags } from '../storage/metadata-store';
import { lockCard, returnFocus, type FocusReturn } from './inline-edit';
import { fold, splitTypedTags, tagOfWord, tagWords } from './tags';
import { t } from './i18n';

/** How long a warning bubble stays visible. */
const WARNING_MS = 3000;

/** Keys usually held for a shortcut; pressing them keeps the last chip marked. */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta']);

interface TagEditOptions {
  /** The card's current tags. */
  tags: readonly string[];
  /** Tags already in use, most used first: offered while typing (047). */
  suggestions?: readonly string[];
  /**
   * Element that gets focus back when the editor is closed with Escape (the button that opened it);
   * in the dock (063), with 완료 and Enter in the empty field too.
   */
  returnFocusTo?: FocusReturn;
  /** Saves the card's tags. Called after each change, only when the tags differ. */
  save(tags: string[]): void;
  /** Called once the editor is gone, before focus goes back and `end` (063: the dock shows its buttons again). */
  closed?(): void;
  /**
   * Called once when the editor closes; `committed` is true when any change was saved, `left` (080) what focus
   * is on its way to from the card's field, pressed or reached by Tab.
   */
  end(result: { committed: boolean; left?: HTMLElement }): void;
}

/** A tag editor that is open: a card's (startTagEdit), or the tag field on its own (078, startTagField). */
export interface TagField {
  /** Closes it as leaving it does (the text still typed becomes tags, when they fit), without moving focus. */
  stop(): void;
  /** Makes tags of the text still typed, as closing it does, but stays open (079: the page is going away). */
  keepTyped(): void;
  /** Offers `tags` (most used first) from now on: they are worked out once the page shows. */
  suggest(tags: readonly string[]): void;
  /** Shows `tags` as its chips, saving nothing (078: they were changed elsewhere); what is typed stays. */
  show(tags: readonly string[]): void;
  /** Puts focus in its field. */
  focus(): void;
}

/**
 * Edits the tags of `card` in `host`: the card itself (the editor laid over its text), or (063) the
 * dock's place for an editor (closed with `stop` when the dock moves on to something else).
 */
export function startTagEdit(host: HTMLElement, card: HTMLElement, options: TagEditOptions): TagField {
  return openTagEditor(host, card, options);
}

/**
 * The tag field on its own in `host` (078: the quick add's window): no card to lock, and no heading
 * or 완료 of its own. It takes focus only when asked (TagField.focus), and closes only with `stop` or
 * Enter in the empty field (`end`: the page's 완료); Escape and focus leaving it are the page's.
 */
export function startTagField(host: HTMLElement, options: TagEditOptions): TagField {
  return openTagEditor(host, null, options);
}

function openTagEditor(host: HTMLElement, card: HTMLElement | null, options: TagEditOptions): TagField {
  const doc = host.ownerDocument;
  const alone = card === null;
  const docked = !alone && host !== card;
  let suggestions = options.suggestions ?? [];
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
  list.setAttribute('aria-label', t('tags.list'));
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = 'card-tags-form-input';
  input.setAttribute(
    'aria-label',
    t('tags.input', { max: MAX_TAGS, length: MAX_TAG_LENGTH }),
  );
  input.placeholder = t('tags.placeholder');
  input.autocomplete = 'off';
  input.spellcheck = false;
  field.append(list, input);
  // Tags in use that fit what is typed (the most used ones while nothing is): a press, or ↑↓ then
  // Enter, or Tab, adds one (047).
  const offer = doc.createElement('div');
  offer.className = 'card-tags-suggestions';
  offer.id = `tag-suggestions-${Math.random().toString(36).slice(2)}`;
  offer.setAttribute('role', 'listbox');
  offer.setAttribute('aria-label', t('tags.suggestions'));
  input.setAttribute('aria-controls', offer.id);
  input.setAttribute('aria-autocomplete', 'list');
  form.append(field, offer);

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
  /**
   * In the dock (063): the editor with its heading and 완료. The bubble is in its flow, between the box
   * and the suggestions, so it covers neither the heading and 완료 nor the box.
   */
  const panel = docked ? doc.createElement('div') : null;
  const done = docked ? doc.createElement('button') : null;
  if (panel && done) {
    panel.className = 'dock-editor-panel';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', t('tile.tags'));
    const head = doc.createElement('div');
    head.className = 'editor-head';
    const title = doc.createElement('p');
    title.className = 'editor-title';
    title.textContent = t('tile.tags');
    done.type = 'button';
    done.className = 'editor-done';
    done.textContent = t('tags.done');
    head.append(title, done);
    form.insertBefore(bubble, offer);
    panel.append(head, form);
  }
  // On its own (078), the bubble is in its flow as in the dock.
  if (alone) form.insertBefore(bubble, offer);

  /**
   * Puts the bubble just above the box (which grows upward from the card's bottom), inside the card.
   * In the dock (063), where the bubble is in the editor's flow, this keeps the field, the bubble and
   * the suggestions in view as they change instead (a low dock scrolls; the box grows with its chips).
   */
  const placeBubble = () => {
    // On its own (078) the page shows it whole: nothing to place or scroll.
    if (!card) return;
    if (panel) {
      if (!panel.isConnected) return;
      // The field typed in last: it stays in view when they do not all fit (its chips above may not).
      for (const element of [offer, bubble, input]) if (!element.hidden) element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return;
    }
    if (bubble.hidden) return;
    // From the box's top in the card's layout (the form sits at the card's bottom; the suggestions
    // under the box, 047): 6px above it when there is room, else at the card's top (047, which also
    // keeps it off the box when the box almost fills the card).
    const fieldTop = card.clientHeight - form.offsetHeight + field.offsetTop - form.scrollTop;
    const room = fieldTop - 6 >= bubble.offsetHeight + 4;
    const bottom = room ? card.clientHeight - fieldTop + 6 : card.clientHeight - bubble.offsetHeight - 4;
    bubble.style.bottom = `${Math.max(0, bottom)}px`;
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
        remove.setAttribute('aria-label', t('tags.remove', { tag }));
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
    if (offer.isConnected) drawSuggestions();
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
    if (notify && tooLong.length > 0) warn(t('tags.tooLong', { length: MAX_TAG_LENGTH }));
    else if (notify && all.length > MAX_TAGS) warn(t('tags.tooMany', { max: MAX_TAGS }));
    return tooLong;
  };
  /** Turns the words before the field's last separator into chips. */
  const takeTyped = () => {
    const { words, rest } = splitTypedTags(input.value);
    if (rest === input.value) return;
    input.value = [...addWords(words, true), rest].filter(Boolean).join(' ');
  };

  /** The suggestions shown, and the one marked by ↑↓ (-1: none). */
  let offered: string[] = [];
  let active = -1;
  const SUGGESTIONS = 5;
  const markActive = (index: number) => {
    active = index;
    offer.querySelectorAll<HTMLElement>('.card-tags-suggestion').forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
    if (index >= 0) input.setAttribute('aria-activedescendant', `${offer.id}-${index}`);
    else input.removeAttribute('aria-activedescendant');
  };
  const drawSuggestions = () => {
    // Tags are the same whatever their case (metadata-store): one of each, none already on the card.
    const taken = new Set(tags.map(fold));
    const pool = suggestions.filter((tag) => {
      const key = fold(tag);
      if (taken.has(key)) return false;
      taken.add(key);
      return true;
    });
    // "#" typed in front is not part of the tag (tagOfWord).
    const query = fold(input.value.trim().replace(/^#+/, ''));
    offered = (
      query === ''
        ? pool
        : [...pool.filter((tag) => fold(tag).startsWith(query)), ...pool.filter((tag) => !fold(tag).startsWith(query) && fold(tag).includes(query))]
    ).slice(0, SUGGESTIONS);
    offer.replaceChildren(
      ...offered.map((tag, index) => {
        const option = doc.createElement('button');
        option.type = 'button';
        option.className = 'card-tags-suggestion';
        option.id = `${offer.id}-${index}`;
        option.setAttribute('role', 'option');
        option.tabIndex = -1;
        option.dataset.tag = tag;
        option.textContent = `#${tag}`;
        return option;
      }),
    );
    offer.hidden = offered.length === 0;
    markActive(-1);
    placeBubble();
  };
  /** Adds the suggested `tag` (whole, spaces and all) and clears what was typed. */
  const takeSuggestion = (tag: string) => {
    const all = uniqueTags([...tags, tag]);
    setTags(all.slice(0, MAX_TAGS));
    if (all.length > MAX_TAGS) warn(t('tags.tooMany', { max: MAX_TAGS }));
    input.value = '';
    drawSuggestions();
    input.focus();
  };
  // The press does not take focus from the field (which would close the editor).
  offer.addEventListener('mousedown', (event) => event.preventDefault());
  offer.addEventListener('click', (event) => {
    const tag = (event.target as Element | null)?.closest<HTMLElement>('.card-tags-suggestion')?.dataset.tag;
    if (tag !== undefined) takeSuggestion(tag);
  });

  drawChips();
  drawSuggestions();
  const unlock = card ? lockCard(card, input, { apart: docked }) : () => {};
  if (panel) host.append(panel);
  else if (card) card.append(form, bubble);
  else host.append(form);
  if (card) input.focus();
  // The suggestions too, in a low dock (063).
  if (panel) placeBubble();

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
    drawSuggestions();
  });

  let finished = false;
  const finish = (focusBack: boolean, left: EventTarget | null = null) => {
    if (finished) return;
    finished = true;
    clearTimeout(warningTimer);
    addWords(tagWords(input.value), false);
    // On its own (078) the page closes with it: it stays as it was meanwhile.
    if (!alone) {
      form.remove();
      bubble.remove();
      panel?.remove();
    }
    unlock();
    options.closed?.();
    if (focusBack) returnFocus(options.returnFocusTo);
    options.end({ committed, ...(left instanceof HTMLElement && { left }) });
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (composing) return;
    if (input.value.trim() === '') {
      // A key closes it: in the dock focus goes back to its button (063).
      finish(docked);
      return;
    }
    input.value = addWords(tagWords(input.value), true).join(' ');
    drawSuggestions();
  });
  input.addEventListener('keydown', (event) => {
    if (composing || event.isComposing) return;
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && offered.length > 0) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      markActive(active < 0 ? (step > 0 ? 0 : offered.length - 1) : (active + step + offered.length) % offered.length);
      return;
    }
    if (event.key === 'Enter' && active >= 0 && offered[active] !== undefined) {
      event.preventDefault();
      takeSuggestion(offered[active]!);
      return;
    }
    // Tab completes what is typed with the marked suggestion, else the first.
    if (event.key === 'Tab' && !event.shiftKey && input.value.trim() !== '' && offered.length > 0) {
      event.preventDefault();
      takeSuggestion(offered[Math.max(active, 0)]!);
      return;
    }
    if (event.key === 'Backspace' && input.value === '' && tags.length > 0) {
      event.preventDefault();
      // A held key repeats; it only marks, so holding Backspace to clear the text stops at the chips.
      if (marked && !event.repeat) setTags(tags.slice(0, -1));
      else mark(true);
      return;
    }
    if (!MODIFIER_KEYS.has(event.key)) mark(false);
    if (event.key === 'Escape' && !alone) {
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
  const stop = () => finish(false);
  const editor: TagField = {
    stop,
    keepTyped() {
      input.value = addWords(tagWords(input.value), false).join(' ');
    },
    suggest(next) {
      suggestions = next;
      if (!finished) drawSuggestions();
    },
    show(next) {
      // The same tags (the gallery tells it every change to any bookmark's, 079): a chip marked stays so.
      if (next.join('\n') === tags.join('\n')) return;
      mark(false);
      tags = [...next];
      drawChips();
      if (!finished) drawSuggestions();
    },
    focus: () => input.focus(),
  };
  if (alone) return editor;
  if (!panel || !done) {
    input.addEventListener('blur', (event) => finish(false, event.relatedTarget));
    return editor;
  }
  // In the dock (063): presses in the editor keep focus in the field (its chips' ×, the suggestions,
  // the gaps), 완료 closes it, Escape closes it from 완료 too, and it closes when focus leaves it, not
  // when focus moves between its field and 완료. The page losing focus with focus still in it (another
  // window) is not leaving it: the page keeps its focused element, the field, for when it comes back.
  // Tab past its last control is: focus goes to the browser's own controls, and the page keeps none.
  panel.addEventListener('mousedown', (event) => {
    if (event.target !== input) event.preventDefault();
  });
  done.addEventListener('click', () => finish(true));
  done.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    finish(true);
  });
  panel.addEventListener('focusout', (event) => {
    if (panel.contains(event.relatedTarget as Node | null)) return;
    setTimeout(() => {
      if (!panel.contains(doc.activeElement)) stop();
    });
  });
  return editor;
}
