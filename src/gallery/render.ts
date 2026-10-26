// Builds the card elements. Text is always set with textContent so titles cannot inject markup.
import { displayHost, displayMeta, displayTitle, isOpenable, type BookmarkItem } from './bookmarks';
import { hueOf, initialOf } from './fallback-art';
import { PLACEHOLDER_MAX_WIDTH, youtubeThumbnailUrl } from './youtube';

/**
 * Adds the thumbnail image over the fallback art. The art stays underneath, so a slow, missing
 * or placeholder image simply leaves it visible.
 */
function addThumbnail(thumb: HTMLElement, src: string, doc: Document): void {
  const img = doc.createElement('img');
  img.className = 'card-image';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.addEventListener('load', () => {
    if (img.naturalWidth <= PLACEHOLDER_MAX_WIDTH) img.remove();
    else thumb.classList.add('card-thumb--image');
  });
  img.addEventListener('error', () => img.remove());
  img.src = src;
  thumb.append(img);
}

function actionButton(doc: Document, className: string, symbol: string, label: string, title: string): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = `card-action ${className}`;
  button.title = label;
  button.setAttribute('aria-label', `${label}: ${title}`);
  button.textContent = symbol;
  return button;
}

/**
 * A card is an <article> holding the link (thumbnail, title, meta, tags) and the action buttons
 * next to it (a button may not sit inside a link): rename, for bookmarks that can be changed, and
 * tags, for every bookmark (tags live in the extension's storage, not in the bookmark).
 */
export function createCard(item: BookmarkItem, tags: readonly string[] = [], doc: Document = document): HTMLElement {
  const title = displayTitle(item);
  const host = displayHost(item.url);

  const card = doc.createElement('article');
  card.className = 'card';
  card.dataset.id = item.id;

  const link = doc.createElement(isOpenable(item.url) ? 'a' : 'div');
  link.className = 'card-link';
  link.title = item.url;
  if (link instanceof HTMLAnchorElement) {
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    card.classList.add('card--disabled');
  }

  const thumb = doc.createElement('div');
  thumb.className = 'card-thumb';
  const hue = hueOf(host || item.url);
  thumb.style.setProperty('--hue', String(hue));
  const initial = doc.createElement('span');
  initial.className = 'card-initial';
  initial.setAttribute('aria-hidden', 'true');
  initial.textContent = initialOf(title);
  thumb.append(initial);
  const thumbnailUrl = youtubeThumbnailUrl(item.url);
  if (thumbnailUrl) addThumbnail(thumb, thumbnailUrl, doc);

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
  card.append(actionButton(doc, 'card-tags-edit', '#', '태그 편집', title));
  if (item.editable) card.append(actionButton(doc, 'card-edit', '✎', '이름 바꾸기', title));
  return card;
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
  list.setAttribute('aria-label', '태그');
  for (const tag of tags) {
    const chip = doc.createElement('li');
    chip.className = 'card-tag';
    chip.textContent = `#${tag}`;
    list.append(chip);
  }
  card.querySelector('.card-body')?.append(list);
}

export function renderCards(
  container: HTMLElement,
  items: BookmarkItem[],
  tagsOf: (item: BookmarkItem) => readonly string[] = () => [],
  doc: Document = document,
): void {
  if (items.length === 0) {
    const empty = doc.createElement('p');
    empty.className = 'cards-empty';
    empty.textContent = '북마크가 없습니다.';
    container.replaceChildren(empty);
    return;
  }
  const fragment = doc.createDocumentFragment();
  for (const item of items) fragment.append(createCard(item, tagsOf(item), doc));
  container.replaceChildren(fragment);
}
