// Opening the gallery failed (076): its storage could not be read, or its first drawing failed. In
// place of a blank page, the page says so in its language: what failed, the error's own words, and
// 다시 열기, which opens the page again. Drawn by script over the page (index.html is left as it is),
// whose controls are out of reach meanwhile, its keys too: they would do nothing, the page not being
// open, or open its windows over this one.
import { t } from './i18n';

const ID = 'start-failure';

/** Shows why the gallery could not open, 다시 열기 focused; once (a later failure changes nothing). */
export function showStartFailure(error: unknown): void {
  if (document.getElementById(ID)) return;
  const cover = document.createElement('div');
  cover.id = ID;
  cover.className = 'start-failure';
  // In the frame of the page's other windows (their buttons too).
  const box = document.createElement('div');
  box.className = 'confirm-dialog start-failure-box';
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'start-failure-title');
  box.setAttribute('aria-describedby', 'start-failure-error');
  const title = document.createElement('h2');
  title.id = 'start-failure-title';
  title.className = 'start-failure-title';
  title.textContent = t('start.failed');
  const message = document.createElement('p');
  message.id = 'start-failure-error';
  message.className = 'start-failure-error';
  message.textContent = error instanceof Error ? error.message : String(error);
  const actions = document.createElement('div');
  actions.className = 'confirm-actions';
  const reopen = document.createElement('button');
  reopen.type = 'button';
  reopen.className = 'confirm-create start-failure-reopen';
  reopen.textContent = t('start.reopen');
  reopen.addEventListener('click', () => location.reload());
  actions.append(reopen);
  box.append(title, message, actions);
  cover.append(box);
  for (const child of document.body.children) {
    if (child instanceof HTMLElement) child.inert = true;
  }
  // The page's keys (its shortcuts) reach no listener; the browser's own (Tab, Enter and Space on
  // 다시 열기) still work, as they are not listeners.
  window.addEventListener('keydown', (event) => event.stopImmediatePropagation(), true);
  document.body.append(cover);
  reopen.focus();
}

/**
 * Waits for `step`, a part of opening the gallery (076). If it fails, the page says why
 * (showStartFailure), and the step fails still: the page's script goes no further, and the error
 * reaches the console, as before.
 */
export async function opening<T>(step: Promise<T>): Promise<T> {
  try {
    return await step;
  } catch (error) {
    showStartFailure(error);
    throw error;
  }
}
