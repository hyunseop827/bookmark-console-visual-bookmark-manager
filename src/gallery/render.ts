// Builds the card elements. Text is always set with textContent so titles cannot inject markup.
import { displayHost, displayMeta, displayTitle, isOpenable, type BookmarkItem } from './bookmarks';
import { artHueOf, initialOf } from './fallback-art';
import { folderName } from './folder-name';
import { hueOf, type FolderColor } from './folder-colors';
import { shapeSlots, type FolderShape } from './folder-shape';
import { PLACEHOLDER_MAX_WIDTH } from './youtube';
import { num, t } from './i18n';
import type { ThumbnailLook } from '../storage/thumbnail-store';

/**
 * Finds the YouTube thumbnail of a link: its video's, from the link, or its playlist's, from what the
 * gallery has cached. Set by the gallery, which gives one only while previews are on (061: one switch
 * for every picture fetched from the web); none by default.
 */
let youtubeThumbnail: (url: string) => string | undefined = () => undefined;

export function setYouTubeThumbnail(find: (url: string) => string | undefined): void {
  youtubeThumbnail = find;
}

/**
 * Finds the thumbnails the user chose for a link, most preferred first (this PC's photo, then the
 * synced address); set by the gallery, none by default.
 */
let customThumbnails: (url: string) => string[] = () => [];

export function setCustomThumbnail(find: (url: string) => string[]): void {
  customThumbnails = find;
}

/**
 * Finds the look typed for a link (063): the text and color its picture shows in place of the fallback
 * art; set by the gallery, none by default. A link with one shows no picture fetched from the web
 * (a YouTube thumbnail, a web preview), only this PC's photo over it.
 */
let customLook: (url: string) => ThumbnailLook | undefined = () => undefined;

export function setCustomLook(find: (url: string) => ThumbnailLook | undefined): void {
  customLook = find;
}

/** Finds the web preview (021) of a link, while web previews are on; set by the gallery, none by default. */
let webPreview: (url: string) => string | undefined = () => undefined;

export function setWebPreview(find: (url: string) => string | undefined): void {
  webPreview = find;
}

/** A thumbnail to try. A YouTube image may be the small placeholder for a removed video. */
interface ThumbnailSource {
  src: string;
  youtube: boolean;
}

/**
 * The thumbnails to try for `url`, in order: chosen ones, the YouTube video or playlist, the web
 * preview; with a look typed for it (063), chosen ones only.
 */
function thumbnailSources(url: string): ThumbnailSource[] {
  if (customLook(url) !== undefined) return customThumbnails(url).map((src) => ({ src, youtube: false }));
  const youtube = youtubeThumbnail(url);
  const preview = webPreview(url);
  return [
    ...customThumbnails(url).map((src) => ({ src, youtube: false })),
    ...(youtube === undefined ? [] : [{ src: youtube, youtube: true }]),
    ...(preview === undefined ? [] : [{ src: preview, youtube: false }]),
  ];
}

/**
 * Sent (bubbling) from a thumbnail when its image comes in and shows (061): the dock, which shows a
 * copy of the chosen tile's picture, copies it again then (a copy has no listeners of its own).
 */
export const THUMBNAIL_SHOWN = 'thumbnail-shown';

/**
 * Adds the first of `sources` as the thumbnail image over the fallback art; when it fails (or is
 * YouTube's placeholder) it is removed and the next one is tried. The art stays underneath, so a
 * slow or missing image simply leaves it visible.
 */
function addThumbnail(thumb: HTMLElement, sources: readonly ThumbnailSource[], doc: Document): void {
  const [source, ...rest] = sources;
  if (!source) return;
  const img = doc.createElement('img');
  img.className = 'card-image';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.draggable = false;
  const next = () => {
    img.remove();
    addThumbnail(thumb, rest, doc);
  };
  img.addEventListener('load', () => {
    if (source.youtube && img.naturalWidth <= PLACEHOLDER_MAX_WIDTH) {
      next();
      return;
    }
    thumb.classList.add('card-thumb--image');
    thumb.dispatchEvent(new Event(THUMBNAIL_SHOWN, { bubbles: true }));
  });
  img.addEventListener('error', next);
  img.src = source.src;
  thumb.append(img);
}

/** The art of a bookmark's picture without a look: the hue of its site and the first letter of its name. */
function baseArt(item: BookmarkItem): { hue: number; initial: string } {
  return { hue: artHueOf(displayHost(item.url) || item.url), initial: initialOf(displayTitle(item)) };
}

/** Widths of texts in ems in the art's type (emWidth), measured once each. */
const textWidths = new Map<string, number>();
let measurer: CanvasRenderingContext2D | null | undefined;
/**
 * Font sizes (px) a text is measured at. Type is wider for its size when small (the system type's
 * small optical size, emoji drawn from bitmaps), so the widest of them is taken: from a folder's paper
 * to the dock.
 */
const MEASURED_SIZES = [2, 3, 4, 6, 8, 12, 16, 24, 100];

/**
 * The width of `text` in ems, in the bold type of the typed text art (063), from which its size is
 * set (styles/tiles.css and folder-tiles.css: as large as fits the picture's width, in every view, on a paper and in the dock).
 * Measured on a canvas in the page's type, once per text; without one, each character is taken as 1.3em.
 */
function emWidth(text: string): number {
  const known = textWidths.get(text);
  if (known !== undefined) return known;
  if (measurer === undefined) measurer = document.createElement('canvas').getContext('2d');
  let width = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].length * 1.3;
  if (measurer) {
    const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
    width = Math.max(
      ...MEASURED_SIZES.map((size) => {
        measurer!.font = `700 ${size}px ${family}`;
        return measurer!.measureText(text).width / size;
      }),
    );
  }
  // A little room for letters drawn past their advance and for rounding.
  const em = Math.max(1, Math.round((width + 0.15) * 100) / 100);
  textWidths.set(text, em);
  return em;
}

/**
 * Draws the art of `thumb` (a card's picture or a folder's paper, `paper`), under any image on it: the
 * first letter (`base.initial`, on a plate on a card) on the site's hue (`base.hue`), or with a look
 * typed for it (063) its text, large, in place of the letter, and its color's hue in place of the
 * site's. Art drawn before is replaced; images are left.
 */
function drawArt(thumb: HTMLElement, base: { hue: number; initial: string }, look: ThumbnailLook | undefined, paper: boolean): void {
  const doc = thumb.ownerDocument;
  thumb.style.setProperty('--hue', String(look?.color ? hueOf(look.color) : base.hue));
  // As vivid as a colored folder (057, styles/folder-window.css).
  if (look?.color) thumb.dataset.color = look.color;
  else delete thumb.dataset.color;
  // Fetched pictures are not added over a look (setCardThumbnail, setPaperThumbnail).
  if (look) thumb.dataset.look = 'true';
  else delete thumb.dataset.look;
  // The text's size follows the picture's width (container units, styles/tiles.css and folder-tiles.css).
  thumb.classList.toggle('thumb--text', look?.text !== undefined);
  thumb.querySelector(':scope > .card-initial, :scope > .folder-paper-initial, :scope > .card-text-art')?.remove();
  const art = doc.createElement('span');
  art.setAttribute('aria-hidden', 'true');
  if (look?.text !== undefined) {
    art.className = 'card-text-art';
    art.textContent = look.text;
    art.style.setProperty('--text-em', String(emWidth(look.text)));
  } else {
    art.className = paper ? 'folder-paper-initial' : 'card-initial';
    art.textContent = base.initial;
  }
  thumb.prepend(art);
}

/**
 * Shows `look` on `thumb`, a copy of `item`'s card picture (063: the dock's, while the look is being
 * chosen), as its card would show it once applied: in its text and color, without images (applying
 * removes the image address and this PC's photo). With no text and no color, the fallback art.
 */
export function previewLook(thumb: HTMLElement, item: BookmarkItem, look: ThumbnailLook): void {
  for (const image of thumb.querySelectorAll('.card-image')) image.remove();
  thumb.classList.remove('card-thumb--image');
  const shown = look.text !== undefined || look.color !== undefined ? look : undefined;
  drawArt(thumb, baseArt(item), shown, false);
}

/** An icon button of a tile; its icon is drawn by the style sheet from its class. */
function actionButton(doc: Document, className: string, label: string, title: string): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = `card-action ${className}`;
  button.title = label;
  button.setAttribute('aria-label', t('tile.labelled', { action: label, name: title }));
  return button;
}

/** The tile's action buttons, in one bar over the top of the thumbnail (shown on hover or focus). */
function actionBar(doc: Document, buttons: HTMLButtonElement[]): HTMLElement {
  const bar = doc.createElement('div');
  bar.className = 'card-actions';
  bar.append(...buttons);
  return bar;
}

/**
 * Tiles built in one go come in one after another: this numbers them for the style sheet (`--i`;
 * from the 13th on they share the last delay, 045). A tile comes in once per page: when its entrance
 * ends its bookmark or folder is remembered, and a tile built for it again (the outer view drawn
 * anew after a search, a folder reopened) or shown again after a filter is marked shown at once.
 */
let entrance = 0;
let entranceReset = 0;
const cameIn = new Set<string>();

function markEntrance(tile: HTMLElement, key: string): void {
  if (cameIn.has(key)) {
    tile.classList.add('tile--shown');
    return;
  }
  if (entranceReset === 0) entranceReset = requestAnimationFrame(() => ((entrance = 0), (entranceReset = 0)));
  tile.style.setProperty('--i', String(Math.min(entrance, 12)));
  entrance += 1;
  const shown = (event: AnimationEvent) => {
    if (event.target !== tile) return; // an animation inside the tile
    tile.classList.add('tile--shown');
    cameIn.add(key);
    tile.removeEventListener('animationend', shown);
  };
  tile.addEventListener('animationend', shown);
}

/**
 * A card is an <article> holding the link (thumbnail, title, meta, tags) and the action buttons
 * next to it (a button may not sit inside a link): rename, move (080) and delete, for bookmarks that can
 * be changed, and thumbnail and tags, for every bookmark (they live in the extension's storage).
 */
export function createCard(item: BookmarkItem, tags: readonly string[] = [], doc: Document = document): HTMLElement {
  const title = displayTitle(item);
  const host = displayHost(item.url);

  const card = doc.createElement('article');
  card.className = 'card';
  card.dataset.id = item.id;
  card.dataset.signature = signatureOf({ kind: 'bookmark', item });
  // The whole card is dragged (drag.ts), not its link.
  card.draggable = item.editable;

  const link = doc.createElement(isOpenable(item.url) ? 'a' : 'div');
  link.className = 'card-link';
  link.title = item.url;
  link.draggable = false;
  if (link instanceof HTMLAnchorElement) {
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    card.classList.add('card--disabled');
  }

  const thumb = doc.createElement('div');
  thumb.className = 'card-thumb';
  drawArt(thumb, { hue: artHueOf(host || item.url), initial: initialOf(title) }, customLook(item.url), false);
  addThumbnail(thumb, thumbnailSources(item.url), doc);

  const body = doc.createElement('div');
  body.className = 'card-body';
  const name = doc.createElement('span');
  name.className = 'card-title';
  name.textContent = title;
  const meta = doc.createElement('span');
  meta.className = 'card-meta';
  meta.textContent = displayMeta(item);
  body.append(name, meta);

  link.append(thumb, body);
  card.append(link);

  setCardTags(card, tags, doc);
  // Thumbnails live in the extension's storage, so every bookmark has this button, like tags.
  const buttons = [actionButton(doc, 'card-thumb-edit', t('tile.thumb'), title), actionButton(doc, 'card-tags-edit', t('tile.tags'), title)];
  if (item.editable) {
    buttons.push(
      actionButton(doc, 'card-edit', t('tile.rename'), title),
      actionButton(doc, 'card-move', t('tile.move'), title),
      actionButton(doc, 'card-delete', t('tile.delete'), title),
    );
  }
  card.append(actionBar(doc, buttons));
  markEntrance(card, `b${item.id}`);
  return card;
}

/**
 * Adds `src` as the thumbnail of a card shown already, unless it has one. `youtube`: a YouTube
 * image, whose small placeholder for a removed video is not shown.
 */
export function setCardThumbnail(card: HTMLElement, src: string, youtube = true): void {
  const thumb = card.querySelector<HTMLElement>('.card-thumb');
  // Nor over a look typed for it (063): a picture fetched while it was chosen.
  if (!thumb || thumb.querySelector('.card-image') || thumb.dataset.look !== undefined) return;
  addThumbnail(thumb, [{ src, youtube }], card.ownerDocument);
}

/**
 * Adds `src` as the thumbnail of a folder's paper shown already (061: an image fetched after its tile
 * was drawn), unless it has one; as setCardThumbnail.
 */
export function setPaperThumbnail(paper: HTMLElement, src: string, youtube = true): void {
  if (paper.querySelector('.card-image') || paper.dataset.look !== undefined) return;
  addThumbnail(paper, [{ src, youtube }], paper.ownerDocument);
}

/**
 * The most of a folder's first items its tile is given; each shape shows as many as it has places
 * for (folder-shape.ts shapeSlots: 격자 4, the others 3).
 */
export const FOLDER_PREVIEWS = 4;

/** One of the first items of a folder, shown on its tile: a bookmark, or a folder (by its name). */
export type FolderPreview = { kind: 'bookmark'; item: BookmarkItem } | { kind: 'folder'; title: string; color?: FolderColor; shape?: FolderShape };

/**
 * A folder in a list of tiles: its contents in Chrome's order (`changeable`: may be renamed and
 * deleted), and its first items (up to FOLDER_PREVIEWS) to show on it.
 */
interface FolderTile {
  id: string;
  title: string;
  counts: { bookmarks: number; folders: number };
  changeable: boolean;
  previews: readonly FolderPreview[];
  /** The color chosen for it (057), else the one its name gives. */
  color?: FolderColor;
  /** The shape it is drawn in (067: its own, else 기본, 069); none draws 기본. */
  shape?: FolderShape;
  /** The text typed for it (064), shown large on it in place of its papers. */
  text?: string;
  /**
   * The images chosen for it (064), most preferred first: this PC's photo, then the synced address.
   * The first that comes in fills it, over its text; with none coming in, it shows as without them.
   */
  images?: readonly string[];
}

/** "북마크 3 · 폴더 1", or "비어 있음". */
export function folderSummary(counts: { bookmarks: number; folders: number }): string {
  const parts = [
    counts.bookmarks > 0 ? t('folder.bookmarks', { n: num(counts.bookmarks) }) : '',
    counts.folders > 0 ? t('folder.folders', { n: num(counts.folders) }) : '',
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : t('folder.empty');
}

/**
 * One of a folder's first items as a small paper sticking out of the folder: a bookmark shows its
 * thumbnail over its fallback art or its look (like its card), a folder a small folder.
 */
function createPaper(preview: FolderPreview, doc: Document): HTMLElement {
  const paper = doc.createElement('span');
  paper.setAttribute('aria-hidden', 'true');
  if (preview.kind === 'folder') {
    paper.className = 'folder-paper folder-paper--folder';
    paper.style.setProperty('--hue', String(preview.color ? hueOf(preview.color) : artHueOf(folderName(preview.title))));
    if (preview.color) paper.dataset.color = preview.color;
    // A folder inside is drawn small in its own shape (067).
    if (preview.shape) paper.dataset.shape = preview.shape;
    return paper;
  }
  const { item } = preview;
  paper.className = 'folder-paper';
  // Its bookmark's address: an image fetched for it later is added to the paper too (061).
  paper.dataset.url = item.url;
  drawArt(paper, baseArt(item), customLook(item.url), true);
  addThumbnail(paper, thumbnailSources(item.url), doc);
  return paper;
}

/**
 * Adds the first of `sources` (064: a folder's photo, then its image address) as the cover of the
 * folder picture `thumb`, filling its body under the tab; when it fails it is removed and the next one
 * is tried. Until one comes in (and with none), the folder shows as without it: its text, or its papers.
 */
function addFolderCover(thumb: HTMLElement, sources: readonly string[], doc: Document): void {
  const [src, ...rest] = sources;
  if (src === undefined) return;
  const img = doc.createElement('img');
  img.className = 'folder-cover';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.draggable = false;
  img.addEventListener('load', () => {
    thumb.classList.add('folder-thumb--image');
    // The dock copies the chosen tile's picture again (061), as for a card's image.
    thumb.dispatchEvent(new Event(THUMBNAIL_SHOWN, { bubbles: true }));
  });
  img.addEventListener('error', () => {
    img.remove();
    addFolderCover(thumb, rest, doc);
  });
  img.src = src;
  thumb.append(img);
}

/**
 * Draws on the folder picture `thumb` the text typed for it (064; `text`, large in the middle of its
 * body, sized to fit as a card's typed text, 063) and its images (`images`, the first that comes in
 * covering its body), in place of any drawn before. With either, the style sheet hides its papers and
 * its front flap; an image hides the text too.
 */
function drawFolderLook(thumb: HTMLElement, text: string | undefined, images: readonly string[], doc: Document): void {
  thumb.querySelector(':scope > .folder-glyph')?.remove();
  for (const cover of thumb.querySelectorAll(':scope > .folder-cover')) cover.remove();
  thumb.classList.remove('folder-thumb--image');
  // The text's size follows the picture's width (container units, styles/folder-tiles.css).
  thumb.classList.toggle('folder-thumb--glyph', text !== undefined);
  if (text !== undefined) {
    const glyph = doc.createElement('span');
    glyph.className = 'folder-glyph';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = text;
    glyph.style.setProperty('--text-em', String(emWidth(text)));
    thumb.append(glyph);
  }
  addFolderCover(thumb, images, doc);
}

/** Colors the folder picture `thumb`: in `color` (057), else in the hue its name (`title`) gives. */
function colorFolder(thumb: HTMLElement, title: string, color: FolderColor | undefined): void {
  thumb.style.setProperty('--hue', String(color ? hueOf(color) : artHueOf(folderName(title))));
  if (color) thumb.dataset.color = color;
  else delete thumb.dataset.color;
}

/**
 * A folder's picture, as its tile shows it (and the dock an open folder, 060): a folder with a tab
 * and a front flap, in its color, and its first items sticking out of it as papers; or (064) the text
 * or the image chosen for it on its body, in place of the papers and the flap. It is drawn in its
 * shape (folder-shape.ts, 067, 069), which the style sheet draws.
 */
export function createFolderPicture(folder: FolderTile, doc: Document = document): HTMLElement {
  const thumb = doc.createElement('div');
  thumb.className = 'card-thumb folder-thumb';
  drawFolderPicture(thumb, folder, doc);
  return thumb;
}

/**
 * Draws `folder` on `thumb` anew: its picture, or (069) a copy of it in the shape being chosen in its
 * 폴더 설정 (the shapes show different numbers of its items), the copy keeping its own classes.
 */
export function drawFolderPicture(thumb: HTMLElement, folder: FolderTile, doc: Document = thumb.ownerDocument): void {
  thumb.replaceChildren();
  thumb.classList.remove('folder-thumb--glyph', 'folder-thumb--image');
  if (folder.shape) thumb.dataset.shape = folder.shape;
  else delete thumb.dataset.shape;
  colorFolder(thumb, folder.title, folder.color);
  const papers = doc.createElement('span');
  papers.className = 'folder-papers';
  // As many of its first items as its shape shows; the shapes made of places fill the rest with
  // empty ones in its color (069).
  const { count, fill } = shapeSlots(folder.shape);
  papers.append(...folder.previews.slice(0, count).map((preview) => createPaper(preview, doc)));
  while (fill && papers.childElementCount < count) {
    const empty = doc.createElement('span');
    empty.className = 'folder-paper folder-paper--empty';
    empty.setAttribute('aria-hidden', 'true');
    papers.append(empty);
  }
  const flap = doc.createElement('span');
  flap.className = 'folder-flap';
  flap.setAttribute('aria-hidden', 'true');
  thumb.append(papers, flap);
  drawFolderLook(thumb, folder.text, folder.images ?? [], doc);
}

/**
 * Shows `look` on `thumb`, a copy of the picture of the folder named `title` (064: the dock's, while
 * its look is being chosen), as its tile would show it once applied: in its color (or its name's), and
 * with text, the text without images (applying text removes the image address and this PC's photo);
 * without text, its images as they are (applying keeps them), else its papers.
 */
export function previewFolderLook(thumb: HTMLElement, title: string, look: ThumbnailLook): void {
  colorFolder(thumb, title, look.color);
  if (look.text !== undefined) {
    drawFolderLook(thumb, look.text, [], thumb.ownerDocument);
    return;
  }
  thumb.querySelector(':scope > .folder-glyph')?.remove();
  thumb.classList.remove('folder-thumb--glyph');
}

/**
 * A folder tile, laid out like a card: a button that opens the folder window (in the card-link
 * slot, so renaming locks it like a card), 폴더 설정 (064, 069: for every folder, as its look is the
 * gallery's own, not Chrome's) and, for folders that may change, rename, move and delete. Its picture is
 * createFolderPicture's: its first items in its shape (기본: a folder with a tab and a front flap,
 * the items sticking out of it as papers), or the text or image chosen for it.
 */
export function createFolderCard(folder: FolderTile, doc: Document = document): HTMLElement {
  const name = folderName(folder.title);
  const card = doc.createElement('article');
  card.className = 'folder-card';
  card.dataset.folderId = folder.id;
  card.dataset.signature = signatureOf({ kind: 'folder', folder });
  card.draggable = folder.changeable;

  const open = doc.createElement('button');
  open.type = 'button';
  open.className = 'card-link folder-open';
  const thumb = createFolderPicture(folder, doc);
  const body = doc.createElement('span');
  body.className = 'card-body';
  const title = doc.createElement('span');
  title.className = 'card-title folder-name';
  const meta = doc.createElement('span');
  meta.className = 'card-meta';
  meta.textContent = folderSummary(folder.counts);
  body.append(title, meta);
  open.append(thumb, body);
  card.append(open);

  // In the place a bookmark card has it (064).
  const buttons = [actionButton(doc, 'card-thumb-edit', t('tile.folderSettings'), name)];
  if (folder.changeable) {
    buttons.push(
      actionButton(doc, 'card-edit', t('tile.folderRename'), name),
      actionButton(doc, 'card-move', t('tile.move'), name),
      actionButton(doc, 'card-delete', t('tile.folderDelete'), name),
    );
  }
  card.append(actionBar(doc, buttons));
  setFolderCardTitle(card, folder.title);
  markEntrance(card, `f${folder.id}`);
  return card;
}

/** Shows `title` on a folder tile: its name, and in the labels of its buttons. */
export function setFolderCardTitle(card: HTMLElement, title: string): void {
  const name = folderName(title);
  const shown = card.querySelector('.folder-name');
  if (shown) shown.textContent = name;
  card.querySelector('.folder-open')?.setAttribute('aria-label', t('tile.labelled', { action: t('tile.folderOpen'), name }));
  card.querySelector('.card-thumb-edit')?.setAttribute('aria-label', t('tile.labelled', { action: t('tile.folderSettings'), name }));
  card.querySelector('.card-edit')?.setAttribute('aria-label', t('tile.labelled', { action: t('tile.folderRename'), name }));
  card.querySelector('.card-move')?.setAttribute('aria-label', t('tile.labelled', { action: t('tile.move'), name }));
  card.querySelector('.card-delete')?.setAttribute('aria-label', t('tile.labelled', { action: t('tile.folderDelete'), name }));
}

/**
 * One tile of a folder view: a bookmark card or a folder tile. A bookmark of 중복 (062) has the key of
 * its page (`group`), which its card carries as `data-group` (the search hides a page's header with
 * its last shown card).
 */
export type Tile = { kind: 'bookmark'; item: BookmarkItem; group?: string } | { kind: 'folder'; folder: FolderTile };

/**
 * The header of one page in 중복 (062), over its bookmarks: the page's key, the address the bookmarks
 * were compared by (as shown), each bookmark's own address (in their order), their ids, and how many
 * of them 하나만 남기기 deletes (none: no button).
 */
interface DuplicateHeader {
  key: string;
  label: string;
  urls: readonly string[];
  ids: readonly string[];
  removable: number;
}

/** What a list of tiles holds: tiles, and (중복, 062) a header before each page's bookmarks. */
export type ListEntry = Tile | { kind: 'group'; header: DuplicateHeader };

/** The look typed for `url` (063) as part of a signature: its text and color, or nothing. */
function lookOf(url: string): [string, string] | null {
  const look = customLook(url);
  return look ? [look.text ?? '', look.color ?? ''] : null;
}

/**
 * What a tile shows, as one string: a tile whose signature is unchanged is kept as it is (tags are
 * updated separately, by setCardTags). A look typed for a bookmark (063) is part of it, on its card
 * and on a folder's paper; so are a folder's text and images (064).
 */
function signatureOf(tile: ListEntry): string {
  if (tile.kind === 'bookmark') {
    const { title, url, folderPath, editable } = tile.item;
    return JSON.stringify(['bookmark', title, url, folderPath, editable, lookOf(url)]);
  }
  if (tile.kind === 'group') {
    const { label, urls, ids, removable } = tile.header;
    return JSON.stringify(['group', label, urls, ids, removable]);
  }
  const { title, counts, changeable, previews, color, shape, text, images } = tile.folder;
  const shown = previews.map((preview) =>
    preview.kind === 'folder'
      ? ['f', preview.title, preview.color ?? '', preview.shape ?? '']
      : ['b', preview.item.title, preview.item.url, lookOf(preview.item.url)],
  );
  return JSON.stringify(['folder', title, counts.bookmarks, counts.folders, changeable, shown, color ?? '', shape ?? '', text ?? '', images ?? []]);
}

/**
 * Identifies a tile element across redraws: "b<id>" for a bookmark card, "f<id>" for a folder tile,
 * "g<key>" for a page's header in 중복 (062).
 */
export function keyOfElement(element: Element): string | undefined {
  if (!(element instanceof HTMLElement)) return undefined;
  if (element.classList.contains('card') && element.dataset.id !== undefined) return `b${element.dataset.id}`;
  if (element.classList.contains('folder-card') && element.dataset.folderId !== undefined) return `f${element.dataset.folderId}`;
  if (element.classList.contains('dup-group') && element.dataset.groupKey !== undefined) return `g${element.dataset.groupKey}`;
  return undefined;
}

/** The key under which `entry`'s element is kept across redraws (keyOfElement). */
function keyOfEntry(entry: ListEntry): string {
  if (entry.kind === 'bookmark') return `b${entry.item.id}`;
  return entry.kind === 'folder' ? `f${entry.folder.id}` : `g${entry.header.key}`;
}

/**
 * The header of a page in 중복 (062), across the whole row before its bookmarks: the address they were
 * compared by, how many there are, and 하나만 남기기 (the gallery does it). Its title lists each
 * bookmark's own address, one a line. Not a tile (no .card): counts of tiles, moving between them by
 * the arrow keys and dragging pass it by. It comes in with a short fade, once (markEntrance).
 */
function createGroupHeader(header: DuplicateHeader, doc: Document = document): HTMLElement {
  const row = doc.createElement('div');
  row.className = 'dup-group';
  row.dataset.groupKey = header.key;
  row.dataset.signature = signatureOf({ kind: 'group', header });
  row.title = header.urls.join('\n');
  const label = doc.createElement('h3');
  label.className = 'dup-group-label';
  label.textContent = header.label;
  const count = doc.createElement('span');
  count.className = 'dup-group-count';
  count.textContent = t('dup.count', { n: num(header.ids.length) });
  const keep = doc.createElement('button');
  keep.type = 'button';
  keep.className = 'dup-keep-one';
  keep.textContent = t('dup.keepOne');
  keep.setAttribute('aria-label', t('tile.labelled', { action: t('dup.keepOne'), name: header.label }));
  // Which one it keeps, on hover: its own, not the header's list of addresses.
  keep.title = t('dup.keepOneTitle');
  // Nothing to delete (every other copy is managed): no button.
  keep.hidden = header.removable === 0;
  row.append(label, count, keep);
  markEntrance(row, `g${header.key}`);
  return row;
}

/**
 * Fills `container` with tiles, or with `emptyText` when there are none. Tiles already shown that
 * show the same are kept (moved if their place changed, their tags updated, unhidden); only new or
 * changed ones are built, and tiles no longer listed are removed. So a change to one bookmark
 * touches one card, and the other cards keep their loaded thumbnails. Pages' headers (중복, 062) are
 * kept the same way, and each card has the page it is listed under (`data-group`) or none.
 */
export function renderTiles(
  container: HTMLElement,
  tiles: readonly ListEntry[],
  tagsOf: (item: BookmarkItem) => readonly string[],
  emptyText: string,
  doc: Document = document,
): void {
  if (tiles.length === 0) {
    const empty = doc.createElement('p');
    empty.className = 'cards-empty';
    empty.textContent = emptyText;
    container.replaceChildren(empty);
    return;
  }
  const shown = new Map<string, HTMLElement>();
  for (const child of container.children) {
    const key = keyOfElement(child);
    if (key !== undefined) shown.set(key, child as HTMLElement);
  }
  const wanted = tiles.map((tile) => {
    const key = keyOfEntry(tile);
    const signature = signatureOf(tile);
    const kept = shown.get(key);
    let element: HTMLElement;
    if (kept && kept.dataset.signature === signature) {
      shown.delete(key);
      kept.hidden = false;
      if (tile.kind === 'bookmark') setCardTags(kept, tagsOf(tile.item), doc);
      element = kept;
    } else if (tile.kind === 'bookmark') element = createCard(tile.item, tagsOf(tile.item), doc);
    else if (tile.kind === 'folder') element = createFolderCard(tile.folder, doc);
    else element = createGroupHeader(tile.header, doc);
    if (tile.kind === 'bookmark') {
      if (tile.group === undefined) delete element.dataset.group;
      else element.dataset.group = tile.group;
    }
    return element;
  });
  // What is gone or built anew first (080), so that the tiles after it stay in the page as they are, focus in them kept.
  const staying = new Set<ChildNode>(wanted);
  for (const child of [...container.childNodes]) if (!staying.has(child)) child.remove();
  // Put each wanted tile in its place, moving only those that are not there yet.
  let next: ChildNode | null = container.firstChild;
  for (const element of wanted) {
    if (element === next) next = element.nextSibling;
    else container.insertBefore(element, next);
  }
}

/**
 * Shows `tags` as "#tag" chips under the card's text (no chip row without tags). Only touches the
 * chip row, and only when the tags differ from the ones shown, so the rest of the card (its
 * thumbnail above all) stays as it is.
 */
export function setCardTags(card: HTMLElement, tags: readonly string[], doc: Document = document): void {
  const shown = tags.join('\n');
  if (card.dataset.tags === shown) return;
  card.dataset.tags = shown;
  card.querySelector('.card-tags')?.remove();
  if (tags.length === 0) return;
  const list = doc.createElement('ul');
  list.className = 'card-tags';
  list.setAttribute('aria-label', t('tile.tagList'));
  for (const tag of tags) {
    const chip = doc.createElement('li');
    chip.className = 'card-tag';
    chip.textContent = `#${tag}`;
    list.append(chip);
  }
  card.querySelector('.card-body')?.append(list);
}

/** Fills `container` with a card for each bookmark (see renderTiles). */
export function renderCards(
  container: HTMLElement,
  items: readonly BookmarkItem[],
  tagsOf: (item: BookmarkItem) => readonly string[] = () => [],
  doc: Document = document,
): void {
  renderTiles(
    container,
    items.map((item): Tile => ({ kind: 'bookmark', item })),
    tagsOf,
    t('empty.none'),
    doc,
  );
}
