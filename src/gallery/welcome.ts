// The welcome (068): shown on the gallery tab the service worker opens when the extension is first
// installed (background/welcome.ts, the address ending in #welcome). Two steps in a window over the
// gallery: thanks and what to know first (source available for non-commercial use since 076, made with
// Claude, no server of its own), then the first settings (the language, the theme, the shortcut that
// opens the gallery, its button on Chrome's toolbar, 080, and previews). Each setting takes effect at
// once, as in 설정, where it can be changed later; a new language opens the page again, back on the second
// step (#welcome-settings). Escape and 시작하기 close it; the first step only goes on to the settings (072
// took 건너뛰기 away).
import { LANGUAGE_CHOICES, readLanguageChoice, saveLanguageChoice, t, type LanguageChoice } from './i18n';
import { THEME_CHOICES, readTheme, saveTheme, type ThemeChoice } from './theme';

/** The end of the address that asks for the welcome: its first step, or its settings. */
const WELCOME_HASH = '#welcome';
const WELCOME_SETTINGS_HASH = '#welcome-settings';
/** Where the code is published (068; 076: source available under a non-commercial license, LICENSE). */
const SOURCE_URL = 'https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager';
/** What each version changed (080: offered after an update). */
export const CHANGES_URL = `${SOURCE_URL}/blob/main/CHANGELOG.md`;

interface WelcomeHooks {
  /** The keys that open the gallery, as Chrome shows them ('' when none is set). */
  galleryKey(): Promise<string>;
  /** Whether the extension's button is pinned to Chrome's toolbar (080). */
  onToolbar(): Promise<boolean>;
  /** Opens the shortcuts window (over the welcome). */
  openShortcuts(): void;
  /** Whether previews (YouTube thumbnails and web previews, 061) are on. */
  previewsOn(): boolean;
  /**
   * Asks for previews as the toolbar's button does: called in the press, as Chrome asks for access
   * then. Whether they were given (an error of the call is thrown).
   */
  turnOnPreviews(): Promise<boolean>;
  /** The shortcut row was shown (its second step): the shortcut need not be offered again. */
  shortcutShown(): void;
  /** Called when the welcome has closed. */
  closed(): void;
}

interface Welcome {
  /** Shows the welcome when the page's address asks for it (and takes that from the address); whether it did. */
  openIfAsked(): boolean;
  /** Previews were turned on or off. */
  previewsChanged(on: boolean): void;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

function button(className: string, text: string): HTMLButtonElement {
  const made = element('button', className, text);
  made.type = 'button';
  return made;
}

export function startWelcome(hooks: WelcomeHooks): Welcome {
  const dialog = element('dialog', 'welcome');
  dialog.id = 'welcome';
  dialog.setAttribute('aria-labelledby', 'welcome-title');

  // 1: thanks, and what to know first.
  const first = element('section', 'welcome-step');
  first.dataset.step = '1';
  const hero = element('div', 'welcome-hero');
  const icon = element('img', 'welcome-icon');
  icon.src = '../icons/icon.svg';
  icon.alt = '';
  const kicker = element('p', 'welcome-kicker', t('welcome.thanks'));
  const title = element('h2', 'welcome-title', t('welcome.title'));
  title.id = 'welcome-title';
  const lead = element('p', 'welcome-lead', t('welcome.lead'));
  hero.append(icon, kicker, title, lead);
  const notes = element('ul', 'welcome-notes');
  notes.setAttribute('aria-label', t('welcome.notes'));
  const note = (kind: string, name: string, about: string, extra?: HTMLElement) => {
    const item = element('li', 'welcome-note');
    item.dataset.note = kind;
    item.append(element('b', 'welcome-note-name', name), element('span', 'welcome-note-about', about), ...(extra ? [extra] : []));
    notes.append(item);
  };
  const source = element('a', 'welcome-source', t('welcome.sourceLink'));
  source.href = SOURCE_URL;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  note('open', t('welcome.openSource'), t('welcome.openSourceAbout'), source);
  note('claude', t('welcome.claude'), t('welcome.claudeAbout'));
  note('private', t('welcome.private'), t('welcome.privateAbout'));
  const firstActions = element('div', 'welcome-actions');
  const next = button('welcome-next welcome-primary', t('welcome.next'));
  firstActions.append(element('span', 'welcome-dots'), next);
  first.append(hero, notes, firstActions);

  // 2: the first settings.
  const second = element('section', 'welcome-step');
  second.dataset.step = '2';
  const settingsTitle = element('h2', 'welcome-title', t('welcome.settings'));
  settingsTitle.id = 'welcome-settings-title';
  const settingsLead = element('p', 'welcome-lead', t('welcome.settingsLead'));
  const rows = element('div', 'welcome-rows');
  const row = (name: string, ...controls: HTMLElement[]) => {
    const line = element('div', 'welcome-row');
    line.append(element('span', 'welcome-row-name', name), ...controls);
    rows.append(line);
    return line;
  };
  const language = element('select', 'gallery-sort welcome-language');
  language.setAttribute('aria-label', t('settings.language'));
  for (const { value, label } of LANGUAGE_CHOICES) language.append(new Option(label, value));
  language.value = readLanguageChoice();
  const languageBox = element('span', 'select-box');
  languageBox.append(language);
  row(t('welcome.language'), languageBox);
  const themes = element('div', 'welcome-themes');
  themes.setAttribute('role', 'radiogroup');
  themes.setAttribute('aria-label', t('settings.theme'));
  for (const { value, name } of THEME_CHOICES) {
    const option = button('welcome-theme', t(name));
    option.setAttribute('role', 'radio');
    option.dataset.choice = value;
    option.prepend(element('span', 'welcome-theme-swatch'));
    themes.append(option);
  }
  row(t('settings.theme'), themes);
  const key = element('span', 'welcome-key');
  const setKey = button('welcome-set-key', t('welcome.setKey'));
  row(t('welcome.shortcut'), key, setKey);
  // An extension cannot pin its own button (080): how to, until it is.
  const toolbar = element('span', 'welcome-toolbar');
  row(t('welcome.toolbar'), toolbar);
  const previews = button('welcome-previews', t('tools.previewsOn'));
  // What previews do, or (in place of it, said at once) why they did not come on: the page's status
  // line is under this window.
  const previewsAbout = element('span', 'welcome-row-about', t('welcome.previewsAbout'));
  previewsAbout.setAttribute('role', 'status');
  row(t('welcome.previews'), previewsAbout, previews);
  const secondActions = element('div', 'welcome-actions');
  const back = button('welcome-back', t('welcome.back'));
  const start = button('welcome-start welcome-primary', t('welcome.start'));
  secondActions.append(back, element('span', 'welcome-dots'), start);
  second.append(settingsTitle, settingsLead, rows, secondActions);

  dialog.append(first, second);
  document.body.append(dialog);

  /** The theme chosen now, marked; only it in the Tab order (the arrow keys move between them). */
  const markTheme = () => {
    const shown = readTheme();
    for (const option of themes.querySelectorAll<HTMLElement>('.welcome-theme')) {
      const on = option.dataset.choice === shown;
      option.setAttribute('aria-checked', String(on));
      option.tabIndex = on ? 0 : -1;
    }
  };
  const showKey = async () => {
    const keys = await hooks.galleryKey().catch(() => '');
    key.textContent = keys === '' ? t('welcome.noKey') : t('welcome.key', { keys });
    key.dataset.set = String(keys !== '');
  };
  const showToolbar = async () => {
    const pinned = await hooks.onToolbar().catch(() => false);
    toolbar.textContent = t(pinned ? 'welcome.pinned' : 'welcome.notPinned');
    toolbar.dataset.set = String(pinned);
  };
  const showPreviews = (on: boolean) => {
    previews.textContent = t(on ? 'welcome.previewsOnNow' : 'tools.previewsOn');
    previews.disabled = on;
    previews.setAttribute('aria-pressed', String(on));
  };

  const show = (step: 1 | 2, focus = true) => {
    first.hidden = step !== 1;
    second.hidden = step !== 2;
    dialog.setAttribute('aria-labelledby', step === 1 ? 'welcome-title' : 'welcome-settings-title');
    for (const dots of dialog.querySelectorAll<HTMLElement>('.welcome-dots')) dots.dataset.step = String(step);
    if (step === 2) {
      markTheme();
      showPreviews(hooks.previewsOn());
      void showKey();
      void showToolbar();
      hooks.shortcutShown();
    }
    if (focus) (step === 1 ? next : language).focus();
  };

  next.addEventListener('click', () => show(2));
  back.addEventListener('click', () => show(1));
  start.addEventListener('click', () => dialog.close());
  language.addEventListener('change', () => {
    saveLanguageChoice(language.value as LanguageChoice);
    // Every word is drawn anew: the page opens again, on this step.
    history.replaceState(null, '', location.pathname + location.search + WELCOME_SETTINGS_HASH);
    location.reload();
  });
  const chooseTheme = (option: HTMLElement) => {
    saveTheme(option.dataset.choice as ThemeChoice);
    markTheme();
  };
  themes.addEventListener('click', (event) => {
    const option = (event.target as Element | null)?.closest<HTMLElement>('.welcome-theme');
    if (option) chooseTheme(option);
  });
  themes.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const all = [...themes.querySelectorAll<HTMLElement>('.welcome-theme')];
    const to = all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length]!;
    to.focus();
    chooseTheme(to);
  });
  setKey.addEventListener('click', () => hooks.openShortcuts());
  // The key may have been set meanwhile: in the shortcuts window, or on Chrome's page in another tab.
  document.getElementById('shortcuts-dialog')?.addEventListener('close', () => {
    if (dialog.open) void showKey();
  });
  // The button may have been pinned as well, from Chrome's menu of extensions (080).
  window.addEventListener('focus', () => {
    if (!dialog.open || second.hidden) return;
    void showKey();
    void showToolbar();
  });
  // In the press itself: Chrome asks for access to websites then (061).
  previews.addEventListener('click', () => {
    if (hooks.previewsOn()) return;
    const said = (message: string) => {
      previewsAbout.textContent = message;
      previewsAbout.dataset.warning = 'true';
    };
    hooks.turnOnPreviews().then(
      (granted) => {
        if (!granted) said(t('previews.notGranted'));
      },
      (error: unknown) => said(t('previews.failed', { error: error instanceof Error ? error.message : String(error) })),
    );
  });
  dialog.addEventListener('close', () => hooks.closed());

  return {
    openIfAsked: () => {
      const asked = location.hash === WELCOME_HASH ? 1 : location.hash === WELCOME_SETTINGS_HASH ? 2 : undefined;
      if (asked === undefined) return false;
      // Taken from the address: opened again (or reloaded), the page shows the gallery.
      history.replaceState(null, '', location.pathname + location.search);
      dialog.showModal();
      show(asked);
      return true;
    },
    previewsChanged: (on) => {
      if (!dialog.open) return;
      showPreviews(on);
      if (on) {
        previewsAbout.textContent = t('welcome.previewsAbout');
        delete previewsAbout.dataset.warning;
      }
    },
  };
}
