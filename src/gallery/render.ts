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

/**
 * A card is an <article> holding the link (thumbnail, title, meta) and, for bookmarks that can
 * be changed, a rename button next to it (a button may not sit inside a link).
 */
export function createCard(item: BookmarkItem, doc: Document = document): HTMLElement {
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

  if (item.editable) {
    const edit = doc.createElement('button');
    edit.type = 'button';
    edit.className = 'card-edit';
    edit.title = '이름 바꾸기';
    edit.setAttribute('aria-label', `이름 바꾸기: ${title}`);
    edit.textContent = '✎';
    card.append(edit);
  }
  return card;
}

export function renderCards(container: HTMLElement, items: BookmarkItem[], doc: Document = document): void {
  if (items.length === 0) {
    const empty = doc.createElement('p');
    empty.className = 'cards-empty';
    empty.textContent = '북마크가 없습니다.';
    container.replaceChildren(empty);
    return;
  }
  const fragment = doc.createDocumentFragment();
  for (const item of items) fragment.append(createCard(item, doc));
  container.replaceChildren(fragment);
}
