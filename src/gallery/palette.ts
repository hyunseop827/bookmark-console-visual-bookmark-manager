// The palette: one header button that opens a panel for choosing the theme (theme.ts) and the
// backdrop (backdrop.ts) while seeing them. Each theme is shown as a small preview of the gallery
// in its colors (the style sheet's theme tokens, scoped to the preview by data-preview) with a row
// of its main colors; each backdrop as a swatch painted as it would show in the theme shown now. (064 to
// 068 chose the folder shape here too; 069 gives each folder its own, in its 폴더 설정.) The panel also
// chooses the language (053) and holds the rows that open the shortcuts, backup, storage and reset windows
// (051, 073, 080, 066): each window opens itself, and pressing its row only closes the panel here.
import { backdropMenu, paintOf, readBackdrop, saveBackdrop, type Backdrop, type Theme } from './backdrop';
import { THEME_CHOICES, readTheme, saveTheme, type ThemeChoice } from './theme';
import { LANGUAGE_CHOICES, readLanguageChoice, saveLanguageChoice, t, type LanguageChoice } from './i18n';

/** The theme tokens shown as a theme's palette, in order, with their names. */
export const PALETTE_TOKENS: readonly { token: string; label: string }[] = [
  { token: '--bg', get label() { return t('palette.bg'); } },
  { token: '--surface-strong', get label() { return t('palette.card'); } },
  { token: '--accent', get label() { return t('palette.accent'); } },
  { token: '--text', get label() { return t('palette.text'); } },
  { token: '--text-dim', get label() { return t('palette.textDim'); } },
];

/**
 * Where an arrow key goes in a row of `count` choices from `current`: the next or previous one,
 * round (as in a radio group), Home and End to the first and last; undefined for other keys.
 */
export function radioStep(count: number, current: number, key: string): number | undefined {
  if (count === 0) return undefined;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}

/** The theme the page shows now. */
function shownTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/** A small picture of the gallery in `theme`: header, two tiles, an accent, text lines. */
function themePreview(theme: Theme): HTMLElement {
  const preview = document.createElement('span');
  preview.className = 'palette-scope palette-preview';
  preview.dataset.preview = theme;
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML =
    '<span class="palette-preview-bar"><span class="palette-preview-accent"></span></span>' +
    '<span class="palette-preview-tile"><span class="palette-preview-line"></span><span class="palette-preview-line palette-preview-line--dim"></span></span>' +
    '<span class="palette-preview-tile"><span class="palette-preview-line"></span><span class="palette-preview-line palette-preview-line--dim"></span></span>';
  return preview;
}

/** The main colors of `theme`, as dots. */
function themeDots(theme: Theme): HTMLElement {
  const dots = document.createElement('span');
  dots.className = 'palette-scope palette-dots';
  dots.dataset.preview = theme;
  dots.setAttribute('aria-hidden', 'true');
  for (const { token, label } of PALETTE_TOKENS) {
    const dot = document.createElement('span');
    dot.className = 'palette-dot';
    dot.style.background = `var(${token})`;
    dot.title = label;
    dots.append(dot);
  }
  return dots;
}

function radio(className: string, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('role', 'radio');
  const name = document.createElement('span');
  name.className = 'palette-name';
  name.textContent = label;
  button.append(name);
  return button;
}

/**
 * Marks the chosen radio of `group` checked, and makes it the group's one Tab stop. (Also the gallery's
 * 보여 줄 것 and 북마크's filter, 078.)
 */
export function check(group: HTMLElement, chosen: (button: HTMLElement) => boolean): void {
  for (const button of group.querySelectorAll<HTMLElement>('[role="radio"]')) {
    const checked = chosen(button);
    button.setAttribute('aria-checked', String(checked));
    button.tabIndex = checked ? 0 : -1;
  }
}

/** Arrow keys in a radio group move to the next choice and choose it (as check(), the gallery's too, 078). */
export function moveInGroup(group: HTMLElement, choose: (button: HTMLElement) => void): void {
  group.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const buttons = [...group.querySelectorAll<HTMLElement>('[role="radio"]')];
    const to = radioStep(buttons.length, buttons.indexOf(event.target as HTMLElement), event.key);
    if (to === undefined || !buttons[to]) return;
    event.preventDefault();
    buttons[to].focus();
    choose(buttons[to]);
  });
}

/** The full name of a backdrop, as screen readers say it ("단색 · 남색"). */
export function backdropLabel({ name, group }: Pick<Backdrop, 'name' | 'group'>): string {
  return group === 'solid' ? t('backdrop.solidPrefix', { name: t(name) }) : t(name);
}

/** Set (in this tab) while the page opens again for a new language. */
const LANGUAGE_REOPEN_KEY = 'gallery.languageReopen';

/** Builds the palette panel and wires its button. */
export function startPalette(): void {
  const button = document.getElementById('palette-button') as HTMLButtonElement;
  const panel = document.getElementById('palette')!;
  const themes = document.getElementById('palette-themes')!;
  const backdrops = document.getElementById('palette-backdrops')!;

  for (const { value, name } of THEME_CHOICES) {
    const option = radio('palette-theme', t(name));
    option.dataset.choice = value;
    const previews = document.createElement('span');
    previews.className = 'palette-previews';
    previews.append(themePreview(value));
    const dots = document.createElement('span');
    dots.className = 'palette-dot-rows';
    dots.append(themeDots(value));
    option.prepend(previews);
    option.append(dots);
    themes.append(option);
  }

  for (const { name: group, backdrops: entries } of backdropMenu()) {
    const heading = document.createElement('span');
    heading.className = 'palette-group';
    heading.textContent = t(group);
    heading.setAttribute('aria-hidden', 'true');
    backdrops.append(heading);
    for (const entry of entries) {
      const option = radio('palette-backdrop', t(entry.name));
      option.dataset.backdrop = entry.id;
      option.setAttribute('aria-label', backdropLabel(entry));
      const swatch = document.createElement('span');
      swatch.className = 'palette-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      option.prepend(swatch);
      backdrops.append(option);
    }
  }

  /** Shows the current choices, and paints the backdrop swatches as they would show now. */
  const show = () => {
    const theme = readTheme();
    const backdrop = readBackdrop();
    check(themes, (option) => option.dataset.choice === theme);
    check(backdrops, (option) => option.dataset.backdrop === backdrop);
    for (const option of backdrops.querySelectorAll<HTMLElement>('.palette-backdrop')) {
      const paint = paintOf(option.dataset.backdrop ?? '', shownTheme());
      const swatch = option.querySelector<HTMLElement>('.palette-swatch')!;
      swatch.style.setProperty('--swatch-color', paint.color);
      if (paint.image) swatch.style.setProperty('--swatch-image', `url("${paint.image}")`);
      else swatch.style.removeProperty('--swatch-image');
      swatch.dataset.layer = paint.layer;
    }
    button.title = t('settings.title', { theme: t(THEME_CHOICES.find((choice) => choice.value === theme)!.name) });
  };

  /**
   * Puts the panel under its button, its right edge at the button's, kept 16px inside the window on
   * every side: a short window gives it less height, and it scrolls inside.
   */
  const place = () => {
    const rect = button.getBoundingClientRect();
    const width = panel.offsetWidth;
    const left = Math.max(16, Math.min(rect.right - width, window.innerWidth - 16 - width));
    const top = Math.round(rect.bottom + 8);
    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `${Math.max(120, window.innerHeight - top - 16)}px`;
  };
  const open = () => {
    show();
    panel.hidden = false;
    place();
    button.setAttribute('aria-expanded', 'true');
    themes.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  };
  const close = (returnFocus: boolean) => {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus();
  };

  button.addEventListener('click', () => (panel.hidden ? open() : close(false)));
  // 단축키 (051), 백업 (073; 가져오기's comes after it), 저장 공간 (080) and 초기화 (066) open their windows and
  // close the panel: as such a window closes, focus, which has nowhere to go back to, goes to 설정.
  for (const id of ['shortcuts-button', 'backup-button', 'storage-button', 'reset-button']) document.getElementById(id)?.addEventListener('click', () => close(false));
  for (const id of ['shortcuts-dialog', 'backup-dialog', 'import-dialog', 'storage-dialog', 'reset-dialog']) {
    document.getElementById(id)?.addEventListener('close', () =>
      setTimeout(() => {
        const active = document.activeElement;
        if (!active || active === document.body || active.closest('[hidden]')) button.focus();
      }),
    );
  }
  themes.addEventListener('click', (event) => {
    const option = (event.target as Element | null)?.closest<HTMLElement>('.palette-theme');
    if (option?.dataset.choice) saveTheme(option.dataset.choice as ThemeChoice);
  });
  backdrops.addEventListener('click', (event) => {
    const option = (event.target as Element | null)?.closest<HTMLElement>('.palette-backdrop');
    if (option?.dataset.backdrop) saveBackdrop(option.dataset.backdrop);
  });
  moveInGroup(themes, (option) => saveTheme(option.dataset.choice as ThemeChoice));
  // The about block (071): the extension's name and its manifest's version. The name is the page's
  // own (app.title in index.html, as the tab's title, 075), in the page's language like every word on
  // it (053): the name Chrome shows follows Chrome's language and goes on with what the extension is
  // (" – Visual Bookmark Manager"), too long beside the version.
  const manifest = chrome.runtime.getManifest();
  document.getElementById('palette-version')!.textContent = t('settings.version', { version: manifest.version });
  // The language (053): kept on this PC, then the page opens again in it (every word is drawn anew).
  const language = document.getElementById('palette-language') as HTMLSelectElement;
  for (const { value, label } of LANGUAGE_CHOICES) language.append(new Option(label, value));
  language.value = readLanguageChoice();
  language.addEventListener('change', () => {
    saveLanguageChoice(language.value as LanguageChoice);
    try {
      sessionStorage.setItem(LANGUAGE_REOPEN_KEY, '1');
    } catch {
      // Then the settings stay closed after the page opens again.
    }
    location.reload();
  });
  // Opened again for a new language: back in the settings on the menu, so the next arrow key (which
  // a closed menu takes as a choice on Windows) goes on from there.
  let reopen = false;
  try {
    reopen = sessionStorage.getItem(LANGUAGE_REOPEN_KEY) === '1';
    sessionStorage.removeItem(LANGUAGE_REOPEN_KEY);
  } catch {
    // No session storage: the settings stay closed.
  }
  if (reopen) {
    open();
    language.focus();
  }
  moveInGroup(backdrops, (option) => saveBackdrop(option.dataset.backdrop ?? ''));
  // While the panel is open, Escape closes it wherever focus is (focus back on its button), before
  // the page's own Escape handling (the folder windows stay open).
  document.addEventListener(
    'keydown',
    (event) => {
      if (panel.hidden || event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    },
    true,
  );
  // A press outside the panel closes it; so does focus moving out of it (Tab past its end).
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as Node | null;
    if (target && !panel.contains(target) && !button.contains(target)) close(false);
  });
  // Either way: Tab past the panel's end, or Shift+Tab past its button, to the page or out of it.
  // Only a press inside the panel (on its empty part, which takes no focus) keeps it open.
  let pressInside = false;
  panel.addEventListener('pointerdown', () => {
    pressInside = true;
    setTimeout(() => (pressInside = false));
  });
  const leaveOnFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next ? !panel.contains(next) && !button.contains(next) : !pressInside) close(false);
  };
  panel.addEventListener('focusout', leaveOnFocusOut);
  button.addEventListener('focusout', leaveOnFocusOut);
  // The page's theme or backdrop changed (a choice here, another tab): show it.
  new MutationObserver(show).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-theme-choice', 'data-backdrop'],
  });
  window.addEventListener('storage', show);
  window.addEventListener('resize', () => {
    if (!panel.hidden) place();
  });
  show();
}
