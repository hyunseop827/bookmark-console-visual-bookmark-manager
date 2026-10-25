// Builds the card elements. Text is always set with textContent so titles cannot inject markup.
import { displayHost, displayTitle, isOpenable, type BookmarkItem } from './bookmarks';
import { hueOf, initialOf } from './fallback-art';

export function createCard(item: BookmarkItem, doc: Document = document): HTMLElement {
  const title = displayTitle(item);
  const host = displayHost(item.url);

  const card = doc.createElement(isOpenable(item.url) ? 'a' : 'div');
  card.className = 'card';
  card.dataset.id = item.id;
  card.title = item.url;
  if (card instanceof HTMLAnchorElement) {
    card.href = item.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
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

  const body = doc.createElement('div');
  body.className = 'card-body';
  const name = doc.createElement('span');
  name.className = 'card-title';
  name.textContent = title;
  const meta = doc.createElement('span');
  meta.className = 'card-meta';
  meta.textContent = [host, item.folderPath.join(' / ')].filter(Boolean).join(' · ');
  body.append(name, meta);

  card.append(thumb, body);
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
