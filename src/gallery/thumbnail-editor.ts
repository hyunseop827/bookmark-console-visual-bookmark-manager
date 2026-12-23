// The thumbnail editor (020; 063: in the dock in a wide window, else floating over the page by its
// tile). It has three parts, shown one at a time by tabs at its top, starting on the way the picture
// is chosen now:
// - 자동: what shows without a choice (the YouTube thumbnail or web preview while previews are on,
//   else the first-letter picture), 미리보기 켜기 while previews are off, and 자동으로, which removes
//   the photo, the address, the text and the color.
// - 이미지: a field for an image address (Enter or 적용 saves it) and 사진 올리기 (a photo kept on this
//   PC), with how to use a page's view instead (037, from the page's right-click menu: the gallery
//   cannot capture another tab).
// - 글자·색: text of up to MAX_THUMBNAIL_TEXT characters and a background color (기본 or one of the
//   folder colors, 057), shown on the picture while they are chosen (the dock's copy of it, and the
//   editor's own where there is no dock or the dock is low) and saved by 적용.
// A change saved closes the editor, focus going back to the button that opened it. Escape, 닫기 and
// leaving the editor close it without a change (and drop what was being shown); the page losing focus
// with focus in the editor (the file chooser opens) does not. A check that fails (empty or bad
// address, a file that is not a usable image, no text and no color) is shown in the editor, which
// stays open; the warning goes once another part is shown.
// A folder's look is edited by the same editor (064, `folder`): its 자동 is its papers (no previews to
// turn on), its 이미지 has no page to capture, its 기본 color is its name's, and applying 글자·색 sets
// the color, and with text the text in place of the image (without text, the image stays). A folder's
// is its 폴더 설정 (069), which starts on a part of its own (067), 모양: the folder shapes (기본: none of
// its own), shown on the picture while one is chosen and saved by 적용, apart from the rest of its look.
import { lockCard, returnFocus, type FocusReturn } from './inline-edit';
import { PhotoError } from './photo-store';
import { FOLDER_COLORS, hueOf, type FolderColor } from './folder-colors';
import { DEFAULT_FOLDER_SHAPE, FOLDER_SHAPES, folderShapeIcon, type FolderShape } from './folder-shape';
import { MAX_THUMBNAIL_TEXT, normalizeLook, normalizeThumbnailUrl, textCharacters, type ThumbnailLook } from '../storage/thumbnail-store';
import { MESSAGES } from './messages';
import { languageFor, t } from './i18n';

export interface ThumbnailEditorOptions {
  /** True for a folder's look (064) rather than a bookmark's thumbnail. */
  folder?: boolean;
  /** The address chosen now (synced), if any. */
  currentUrl: string | undefined;
  /** The text and color chosen now (synced, 063), if any. */
  currentLook: ThumbnailLook | undefined;
  /** True when this PC has a photo for the card. */
  hasPhoto: boolean;
  /** The shape a folder has of its own (067), if any. */
  currentShape?: FolderShape;
  /** Saves a folder's own shape, or with undefined takes it away (067); with it, the editor has 모양. */
  setShape?(shape: FolderShape | undefined): Promise<void>;
  /** Draws `picture`, a copy of the folder's picture, in `shape` (069), as the tile would show it. */
  drawShape?(picture: HTMLElement, shape: FolderShape): void;
  /** Whether previews (YouTube thumbnails and web previews, 061) are on now (a bookmark's only). */
  previewsOn?: boolean;
  /** Turns previews on as the toolbar's button does (080: told what they do before Chrome asks for access). */
  turnOnPreviews?(): void;
  /** Element that gets focus back when the editor closes after a press or a key (the button that opened it). */
  returnFocusTo?: FocusReturn;
  /** Saves a checked image address. */
  setUrl(url: string): Promise<void>;
  /** Shrinks and stores a photo; throws PhotoError for a file that cannot be used. */
  setPhoto(file: File): Promise<void>;
  /**
   * Saves a checked look (063), removing the address and this PC's photo; a folder's (064) sets its
   * color, and with text its text, removing the address and this PC's photo (without text, removing
   * only its text).
   */
  setLook(look: ThumbnailLook): Promise<void>;
  /** Removes the photo, the address and the look. */
  reset(): Promise<void>;
  /** A copy of the card's (or folder's) picture as it is. */
  picture(): HTMLElement;
  /** Draws `look` on `picture`, a copy of the card's picture, as the card would show it once applied. */
  drawLook(picture: HTMLElement, look: ThumbnailLook): void;
  /**
   * Shows a look being chosen on the dock's copy of the card's picture (063): `draw` draws it on each
   * copy the dock shows, undefined shows the picture as it is again. The editor also shows it on a
   * copy of the picture (`picture`) of its own beside the text field, which shows without a dock and
   * in a low dock only (styles/thumbnail-editor.css).
   */
  showPreview?(draw: ((picture: HTMLElement) => void) | undefined): void;
  /** Called once the editor is gone, before focus goes back and `end` (063: the dock shows its buttons again). */
  closed?(): void;
  /**
   * Called as a change begins to be saved, which takes a while for a big photo (080). Returns what to call once
   * it is saved, or is not (`error`): before `end`, or after it when the editor closed meanwhile (the dock moved on).
   */
  saving(): (error: unknown) => void;
  /** Called once when the editor closes: after a change (saved or not) or without one. */
  end(result: { committed: boolean; error?: unknown }): void;
}

/** An open thumbnail editor (063). */
export interface ThumbnailEditor {
  /** Closes it without a change and without moving focus (the dock moved on to something else). */
  stop(): void;
  /** Previews were turned on or off: the 자동 part says so. */
  previewsChanged(on: boolean): void;
}

/** The editor's parts, in the order of their tabs (모양 for a folder only, 067, its first, 069). */
const ALL_PARTS = ['shape', 'auto', 'image', 'look'] as const;
type Part = (typeof ALL_PARTS)[number];

/**
 * The right-click menu's words (037) as the page's menu shows them, in Chrome's language (background):
 * the app's own item (078: 북마크 콘솔), and the capture under it.
 */
function captureMenuNames(): { app: string; menu: string } {
  const uiLanguage = (globalThis as { chrome?: { i18n?: { getUILanguage?: () => string } } }).chrome?.i18n?.getUILanguage?.();
  const language = languageFor('auto', uiLanguage);
  return { app: MESSAGES['app.title'][language], menu: MESSAGES['capture.menu'][language] };
}

/**
 * Edits the thumbnail of `card` in `host`: the dock's place for an editor, or a panel floating over
 * the page (063). The card stays as it is, marked as the one being edited. Without a card (064: the
 * folder of a folder window, edited from the dock), no tile is marked.
 */
export function startThumbnailEditor(host: HTMLElement, card: HTMLElement | null, options: ThumbnailEditorOptions): ThumbnailEditor {
  const doc = host.ownerDocument;
  const folder = options.folder === true;
  const PARTS: readonly Part[] = ALL_PARTS.filter((part) => part !== 'shape' || (folder && options.setShape !== undefined));
  const uid = Math.random().toString(36).slice(2);
  const editor = doc.createElement('div');
  editor.className = 'card-thumb-editor';
  editor.setAttribute('role', 'group');
  // A folder's is its 폴더 설정 (069).
  const name = t(folder ? 'thumb.folderEditor' : 'thumb.editor');
  editor.setAttribute('aria-label', name);

  const head = doc.createElement('div');
  head.className = 'editor-head';
  const title = doc.createElement('p');
  title.className = 'editor-title';
  title.textContent = name;
  const close = doc.createElement('button');
  close.type = 'button';
  close.className = 'editor-close';
  close.textContent = t('common.close');
  head.append(title, close);

  // The parts, as tabs: ←→ (Home, End) move between them and show the one reached.
  const tabs = doc.createElement('div');
  tabs.className = 'card-thumb-parts';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', t('thumb.parts'));
  const labels: Record<Part, string> = { auto: t('thumb.partAuto'), image: t('thumb.partImage'), look: t('thumb.partLook'), shape: t('thumb.partShape') };
  const tabOf = {} as Record<Part, HTMLButtonElement>;
  const panelOf = {} as Record<Part, HTMLElement>;
  for (const part of PARTS) {
    const tab = doc.createElement('button');
    tab.type = 'button';
    tab.className = 'card-thumb-part';
    tab.id = `thumb-${uid}-tab-${part}`;
    tab.dataset.part = part;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `thumb-${uid}-${part}`);
    tab.textContent = labels[part];
    tabs.append(tab);
    tabOf[part] = tab;
    const panel = doc.createElement('div');
    panel.className = 'card-thumb-panel';
    panel.id = `thumb-${uid}-${part}`;
    panel.dataset.part = part;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panelOf[part] = panel;
  }

  // 자동
  const about = doc.createElement('p');
  about.className = 'card-thumb-about';
  const autoActions = doc.createElement('div');
  autoActions.className = 'card-thumb-actions';
  const previews = doc.createElement('button');
  previews.type = 'button';
  previews.className = 'card-thumb-previews';
  previews.textContent = t('tools.previewsOn');
  previews.title = t('tools.previewsTitle');
  const reset = doc.createElement('button');
  reset.type = 'button';
  reset.className = 'card-thumb-reset';
  reset.textContent = t('thumb.auto');
  reset.title = t('thumb.autoTitle');
  autoActions.append(previews, reset);
  panelOf.auto.append(about, autoActions);
  const showPreviewState = (on: boolean) => {
    // A folder shows its papers whether previews are on or not (064): nothing to turn on.
    if (folder) {
      about.textContent = t('thumb.autoFolder');
      previews.hidden = true;
      return;
    }
    about.textContent = t(on ? 'thumb.autoOn' : 'thumb.autoOff');
    // Its button goes once they are on: focus on it moves to the part's tab, staying in the editor.
    if (on && doc.activeElement === previews) tabOf.auto.focus();
    previews.hidden = on;
  };
  showPreviewState(options.previewsOn ?? false);

  // 이미지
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
  const imageActions = doc.createElement('div');
  imageActions.className = 'card-thumb-actions';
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
  imageActions.append(upload, file);
  const note = doc.createElement('p');
  note.className = 'card-thumb-note';
  note.textContent = t('thumb.note');
  const capture = doc.createElement('p');
  capture.className = 'card-thumb-note card-thumb-capture';
  capture.textContent = t('thumb.capture', captureMenuNames());
  // A folder has no page whose view could be its picture (064).
  panelOf.image.append(form, imageActions, note, ...(folder ? [] : [capture]));

  // 글자·색
  const lookForm = doc.createElement('form');
  lookForm.className = 'card-thumb-look';
  const textRow = doc.createElement('div');
  textRow.className = 'card-thumb-text-row';
  const text = doc.createElement('input');
  text.type = 'text';
  text.className = 'card-thumb-text';
  text.setAttribute('aria-label', t('thumb.text'));
  text.placeholder = t('thumb.textPlaceholder', { n: MAX_THUMBNAIL_TEXT });
  text.autocomplete = 'off';
  text.spellcheck = false;
  text.value = options.currentLook?.text ?? '';
  // A copy of the picture of its own, to show the look on (063): without the dock, and in a dock too
  // low to show its own picture large (styles/thumbnail-editor.css shows it only then).
  const ownPreview = doc.createElement('span');
  ownPreview.className = 'card-thumb-look-preview';
  ownPreview.setAttribute('aria-hidden', 'true');
  ownPreview.append(options.picture());
  textRow.append(ownPreview, text);
  const swatches = doc.createElement('div');
  swatches.className = 'card-thumb-swatches';
  swatches.setAttribute('role', 'radiogroup');
  swatches.setAttribute('aria-label', t(folder ? 'thumb.folderColors' : 'thumb.colors'));
  let color: FolderColor | undefined = options.currentLook?.color;
  for (const value of [undefined, ...FOLDER_COLORS.map((entry) => entry.value)]) {
    const swatch = doc.createElement('button');
    swatch.type = 'button';
    swatch.className = 'card-thumb-swatch';
    swatch.setAttribute('role', 'radio');
    swatch.dataset.color = value ?? '';
    // 기본 is the site's color for a bookmark, the name's for a folder (057's words, 064).
    const label = value === undefined ? t(folder ? 'color.none' : 'thumb.colorDefault') : FOLDER_COLORS.find((entry) => entry.value === value)!.label;
    swatch.setAttribute('aria-label', label);
    swatch.title = label;
    if (value !== undefined) swatch.style.setProperty('--swatch-hue', String(hueOf(value)));
    swatches.append(swatch);
  }
  const markColor = () => {
    for (const swatch of swatches.querySelectorAll<HTMLElement>('.card-thumb-swatch')) {
      const on = swatch.dataset.color === (color ?? '');
      swatch.setAttribute('aria-checked', String(on));
      swatch.tabIndex = on ? 0 : -1;
    }
  };
  markColor();
  const lookFoot = doc.createElement('div');
  lookFoot.className = 'card-thumb-look-foot';
  const lookNote = doc.createElement('p');
  lookNote.className = 'card-thumb-note';
  // A folder's says what text does to its image, and that without text the image stays (064).
  lookNote.textContent = t(folder ? 'thumb.folderLookNote' : 'thumb.lookNote');
  // Only when applying removes something (or, for a folder, may).
  lookNote.hidden = options.currentUrl === undefined && !options.hasPhoto;
  const lookApply = doc.createElement('button');
  lookApply.type = 'submit';
  lookApply.className = 'card-thumb-look-apply';
  lookApply.textContent = t('thumb.apply');
  lookFoot.append(lookNote, lookApply);
  lookForm.append(textRow, swatches, lookFoot);
  panelOf.look.append(lookForm);

  // 모양 (067): each shape beside a small folder drawn in it (069: 기본 is none of its own); the picture
  // shows the one chosen (its own copy too, as 글자·색's, where there is no dock or the dock is low).
  const shapeForm = doc.createElement('form');
  shapeForm.className = 'card-thumb-shape';
  const shapePreview = doc.createElement('span');
  shapePreview.className = 'card-thumb-shape-preview';
  shapePreview.setAttribute('aria-hidden', 'true');
  const shapeList = doc.createElement('div');
  shapeList.className = 'card-thumb-shapes';
  shapeList.setAttribute('role', 'radiogroup');
  shapeList.setAttribute('aria-label', t('thumb.shapes'));
  let shape: FolderShape | undefined = options.currentShape;
  for (const { value, label } of FOLDER_SHAPES) {
    const option = doc.createElement('button');
    option.type = 'button';
    option.className = 'card-thumb-shape-option';
    option.setAttribute('role', 'radio');
    option.dataset.shape = value;
    const shapeName = doc.createElement('span');
    shapeName.textContent = label;
    option.append(folderShapeIcon(value, doc), shapeName);
    shapeList.append(option);
  }
  const markShape = () => {
    for (const option of shapeList.querySelectorAll<HTMLElement>('.card-thumb-shape-option')) {
      const on = option.dataset.shape === (shape ?? DEFAULT_FOLDER_SHAPE);
      option.setAttribute('aria-checked', String(on));
      option.tabIndex = on ? 0 : -1;
    }
  };
  markShape();
  const shapeFoot = doc.createElement('div');
  shapeFoot.className = 'card-thumb-look-foot';
  const shapeNote = doc.createElement('p');
  shapeNote.className = 'card-thumb-note';
  shapeNote.textContent = t('thumb.shapeNote');
  const shapeApply = doc.createElement('button');
  shapeApply.type = 'submit';
  shapeApply.className = 'card-thumb-shape-apply';
  shapeApply.textContent = t('thumb.apply');
  shapeFoot.append(shapeNote, shapeApply);
  shapeForm.append(shapePreview, shapeList, shapeFoot);
  panelOf.shape?.append(shapeForm);

  const warning = doc.createElement('p');
  warning.className = 'card-thumb-warning';
  warning.setAttribute('role', 'status');
  warning.hidden = true;

  editor.append(head, tabs, ...PARTS.map((part) => panelOf[part]), warning);
  const unlock = card ? lockCard(card, editor, { apart: true }) : () => {};
  host.append(editor);

  const warn = (message: string) => {
    warning.textContent = message;
    warning.hidden = false;
  };

  /** The look the form says now, as it would be kept ({} for no text and no color). */
  const formLook = (): ThumbnailLook => normalizeLook({ text: text.value, ...(color !== undefined && { color }) }) ?? {};
  /** Whether the text or color was changed here: only then is the look shown on the picture. */
  let touched = false;
  /** Whether a shape was chosen here (067): only then is it shown on the picture. */
  let shapeTouched = false;
  let shown: Part = 'auto';
  /** Shows the look (or the shape) the form says on the picture, or (`off`) the picture as it is. */
  const preview = (off = false) => {
    const look = !off && touched && shown === 'look' ? formLook() : undefined;
    const drawn = !off && shapeTouched && shown === 'shape' ? (shape ?? DEFAULT_FOLDER_SHAPE) : undefined;
    const drawShape = (picture: HTMLElement, chosen: FolderShape) => {
      if (options.drawShape) options.drawShape(picture, chosen);
      else picture.dataset.shape = chosen;
    };
    const draw =
      look !== undefined
        ? (picture: HTMLElement) => options.drawLook(picture, look)
        : drawn !== undefined
          ? (picture: HTMLElement) => drawShape(picture, drawn)
          : undefined;
    options.showPreview?.(draw);
    const picture = options.picture();
    draw?.(picture);
    ownPreview.replaceChildren(picture);
    if (panelOf.shape) {
      const copy = options.picture();
      if (drawn !== undefined) drawShape(copy, drawn);
      shapePreview.replaceChildren(copy);
    }
  };

  const show = (part: Part, focus: boolean) => {
    // A warning is about the part that gave it: another part shown, it goes.
    if (part !== shown) warning.hidden = true;
    shown = part;
    for (const each of PARTS) {
      const on = each === part;
      tabOf[each].setAttribute('aria-selected', String(on));
      tabOf[each].tabIndex = on ? 0 : -1;
      panelOf[each].hidden = !on;
    }
    if (focus) tabOf[part].focus();
    preview();
  };
  // A folder's 폴더 설정 starts on 모양 (069); a bookmark's editor on the part of the way chosen now.
  const first: Part = PARTS.includes('shape')
    ? 'shape'
    : options.hasPhoto || options.currentUrl !== undefined
      ? 'image'
      : options.currentLook !== undefined
        ? 'look'
        : 'auto';
  show(first, false);
  if (first === 'image') {
    input.focus();
    input.select();
  } else if (first === 'look') {
    text.focus();
    text.setSelectionRange(text.value.length, text.value.length);
  } else {
    tabOf[first].focus();
  }

  const controls = () => editor.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input');
  /** Disables the controls while `work` runs; returns its error, if any. */
  let busy = false;
  let resetAllowed = options.hasPhoto || options.currentUrl !== undefined || options.currentLook !== undefined;
  reset.disabled = !resetAllowed;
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
  const finish = (result: { committed: boolean; error?: unknown }, focusBack: boolean) => {
    if (finished) return;
    finished = true;
    // What was being shown is dropped (a saved look shows once the tiles are drawn again).
    touched = false;
    preview(true);
    editor.remove();
    unlock();
    options.closed?.();
    if (focusBack) returnFocus(options.returnFocusTo);
    options.end(result);
  };
  /** Runs a change; a PhotoError stays in the editor as a warning, anything else closes it. */
  const change = async (work: () => Promise<void>) => {
    warning.hidden = true;
    const saved = options.saving();
    const error = await run(work);
    saved(error);
    if (finished) return;
    if (error instanceof PhotoError) {
      // Said in 이미지, which a folder's 폴더 설정 may not show (069: it opens on 모양).
      if (shown !== 'image') show('image', false);
      warn(error.message);
      upload.focus();
      return;
    }
    // Focus put elsewhere while it was saved (080: the toast's 되돌리기 or the search field pressed) stays there.
    const active = doc.activeElement;
    const left = active !== null && active !== doc.body && !editor.contains(active);
    finish(error === undefined ? { committed: true } : { committed: false, error }, !left);
  };

  tabs.addEventListener('click', (event) => {
    const part = (event.target as Element | null)?.closest<HTMLElement>('.card-thumb-part')?.dataset.part as Part | undefined;
    if (part !== undefined && !busy) show(part, true);
  });
  tabs.addEventListener('keydown', (event) => {
    const at = PARTS.indexOf(shown);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: PARTS.length - 1 }[event.key];
    if (to === undefined || busy) return;
    event.preventDefault();
    show(PARTS[(to + PARTS.length) % PARTS.length]!, true);
  });

  let composing = false;
  for (const field of [input, text]) {
    field.addEventListener('compositionstart', () => (composing = true));
    field.addEventListener('compositionend', () => {
      composing = false;
      if (field === text) takeText();
    });
  }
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
  // The gallery tells what they do, then asks Chrome (080). The parts say when it is on.
  previews.addEventListener('click', () => options.turnOnPreviews?.());

  /**
   * Takes what is typed as the text: cut to MAX_THUMBNAIL_TEXT characters (not while an input method
   * is composing, which a cut would break), saying so, and shown on the picture.
   */
  const takeText = () => {
    const characters = textCharacters(text.value);
    if (!composing && characters.length > MAX_THUMBNAIL_TEXT) {
      text.value = characters.slice(0, MAX_THUMBNAIL_TEXT).join('');
      warn(t('thumb.textTooLong', { n: MAX_THUMBNAIL_TEXT }));
    }
    touched = true;
    preview();
  };
  text.addEventListener('input', () => {
    warning.hidden = true;
    takeText();
  });
  const chooseColor = (swatch: HTMLElement) => {
    const value = swatch.dataset.color;
    color = FOLDER_COLORS.find((entry) => entry.value === value)?.value;
    markColor();
    warning.hidden = true;
    touched = true;
    preview();
  };
  swatches.addEventListener('click', (event) => {
    const swatch = (event.target as Element | null)?.closest<HTMLElement>('.card-thumb-swatch');
    if (swatch && !busy) chooseColor(swatch);
  });
  // As in a radio group: the arrow keys move and choose.
  swatches.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined || busy) return;
    event.preventDefault();
    const all = [...swatches.querySelectorAll<HTMLElement>('.card-thumb-swatch')];
    const at = all.indexOf(doc.activeElement as HTMLElement);
    const next = all[(at + step + all.length) % all.length]!;
    next.focus();
    chooseColor(next);
  });
  const chooseShape = (option: HTMLElement) => {
    const value = FOLDER_SHAPES.find((entry) => entry.value === option.dataset.shape)?.value;
    shape = value === DEFAULT_FOLDER_SHAPE ? undefined : value;
    markShape();
    warning.hidden = true;
    shapeTouched = true;
    preview();
  };
  shapeList.addEventListener('click', (event) => {
    const option = (event.target as Element | null)?.closest<HTMLElement>('.card-thumb-shape-option');
    if (option && !busy) chooseShape(option);
  });
  // As the colors: the arrow keys move and choose.
  shapeList.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined || busy) return;
    event.preventDefault();
    const all = [...shapeList.querySelectorAll<HTMLElement>('.card-thumb-shape-option')];
    const at = all.indexOf(doc.activeElement as HTMLElement);
    const next = all[(at + step + all.length) % all.length]!;
    next.focus();
    chooseShape(next);
  });
  shapeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy || !options.setShape) return;
    // The same shape again: nothing to write.
    if (shape === options.currentShape) {
      finish({ committed: false }, true);
      return;
    }
    const chosen = shape;
    void change(() => options.setShape!(chosen));
  });
  lookForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (composing || busy) return;
    const look = formLook();
    // A folder always has a color (its name's, 기본): no text and 기본 take its text and color away.
    if (!folder && look.text === undefined && look.color === undefined) {
      warn(t('thumb.lookEmpty'));
      return;
    }
    // The same look again: nothing to write, unless an image would go (applying text removes the
    // address and the photo; a bookmark's look removes them always).
    const now = options.currentLook ?? {};
    const removesImage = (folder ? look.text !== undefined : true) && (options.hasPhoto || options.currentUrl !== undefined);
    if (now.text === look.text && now.color === look.color && !removesImage && (folder || options.currentLook !== undefined)) {
      finish({ committed: false }, true);
      return;
    }
    void change(() => options.setLook(look));
  });

  close.addEventListener('click', () => {
    if (!busy) finish({ committed: false }, true);
  });
  editor.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || busy) return;
    if ((event.target === input || event.target === text) && (composing || event.isComposing)) return;
    event.preventDefault();
    finish({ committed: false }, true);
  });
  // Presses between the controls (gaps, the notes) would move focus out and close the editor.
  editor.addEventListener('mousedown', (event) => {
    if (!(event.target as Element | null)?.closest('button, input')) event.preventDefault();
  });
  editor.addEventListener('focusout', (event) => {
    if (busy || editor.contains(event.relatedTarget as Node | null)) return;
    // The page losing focus with focus still in the editor (the file chooser, Chrome's question about
    // previews, another window) is not leaving it: the page keeps its focused element for when it
    // comes back. Nor is a window over the page (080: what previews do, asked from here), which gives
    // focus back as it closes. Tab past its last control is: focus goes to the browser's own controls,
    // and the page keeps none.
    setTimeout(() => {
      if (busy || editor.contains(doc.activeElement) || doc.querySelector('dialog:modal')) return;
      finish({ committed: false }, false);
    });
  });

  return {
    stop: () => finish({ committed: false }, false),
    previewsChanged: (on) => {
      if (!finished) showPreviewState(on);
    },
  };
}
