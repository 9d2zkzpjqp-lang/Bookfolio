let previous;
const app = () => document.querySelector('#app');
export function hideDialogs(restore = true) {
  document.querySelectorAll('.sheet.open').forEach((el) => {
    el.classList.remove('open');
    el.inert = true;
    el.setAttribute('aria-hidden', 'true');
  });
  if (restore) {
    app().inert = false;
    document.querySelector('#scrim').classList.add('hidden');
    document.body.style.overflow = '';
    document.body.classList.remove('overlay-open');
    if (!previous?.isConnected && previous?.dataset.bookId)
      previous = Array.from(document.querySelectorAll('[data-book-id]')).find(
        (el) => el.dataset.bookId === previous.dataset.bookId,
      );
    previous?.focus({ preventScroll: true });
    previous = null;
  }
}
export function openSheet(selector) {
  previous ??= document.activeElement;
  hideDialogs(false);
  const dialog = document.querySelector(selector);
  dialog.inert = false;
  dialog.setAttribute('aria-hidden', 'false');
  dialog.classList.add('open');
  dialog.scrollTop = 0;
  dialog.setAttribute('aria-label', dialog.querySelector('h2')?.textContent || 'Buch');
  app().inert = true;
  document.body.style.overflow = 'hidden';
  document.body.classList.add('overlay-open');
  document.querySelector('#scrim').classList.remove('hidden');
  dialog.focus({ preventScroll: true });
}
export function initDialogs(close) {
  document.querySelectorAll('.sheet').forEach((el) => {
    el.inert = true;
    el.tabIndex = -1;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
  });
  document.addEventListener('keydown', (e) => {
    const dialog = document.querySelector('.sheet.open');
    if (!dialog) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const targets = [...dialog.querySelectorAll('button,input,textarea,select,summary,a[href]')].filter(
      (el) => el.getClientRects().length && !el.disabled && el.tabIndex >= 0,
    );
    if (!targets.length) {
      e.preventDefault();
      return;
    }
    const first = targets[0],
      last = targets.at(-1);
    if (e.shiftKey && [dialog, first].includes(document.activeElement)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}
