import { accountForms } from './auth.js?v=0.8.0-rc16';
import { renderStatistics } from './statistics.js?v=0.8.0-rc16';
import { normalizeBook } from './books.js?v=0.8.0-rc16';
import {
  IMPORT_FIELDS,
  duplicateBook,
  validateBook,
  validateBackup,
  planBackup,
} from './backup.js?v=0.8.0-rc16';
import { openSheet, hideDialogs, initDialogs } from './dialogs.js?v=0.8.0-rc16';
import { perlentaucherLinkForBook } from './reviews.js?v=0.8.0-rc16';
import {
  ownerKey,
  loadLibrary,
  writeBook,
  drafts,
  same,
  changes,
  mergeChanges,
} from './data.js?v=0.8.0-rc16';
import { completedIn, statusPatch, stars as starText } from './books.js?v=0.8.0-rc16';
import { normalizeBookDescription, prepareDescriptionForDisplay } from './description-text.js?v=0.8.0-rc16';
import {
  lookupBookMetadata,
  makeMetadataPatch,
  missingFields,
  searchBookCatalog,
  lookupSelectedCatalogBook,
} from './metadata.js?v=0.8.0-rc16';
const APP_BUILD = 'V0.8.0-rc16';
const CONFIG = window.BOOKSHELF_CONFIG || {},
  SUPABASE_JS_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.2/+esm',
  LOCAL_KEY = 'meine-bibliothek-v02',
  RECOVERY_KEY = 'bookfolio-lokale-rettung-v080';
const CURRENT_YEAR = new Date().getFullYear();
const STATUS_LABELS = {
    all: 'Alle',
    reading: 'Lese ich',
    finished: 'Gelesen',
    unread: 'Ungelesen',
    wishlist: 'Wunschliste',
    abandoned: 'Abgebrochen',
  },
  FORMAT_LABELS = { ebook: 'E-Book', print: 'Print', audiobook: 'Hörbuch' },
  GENRE_COLORS = ['#8b4d28', '#c47a4c', '#d7a86e', '#8a6c57', '#b69782', '#d4c1ad', '#6c5445', '#a97758'],
  MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const demoBooks = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '9780735211292',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
    status: 'reading',
    rating: 4,
    pages: 320,
    current_page: 208,
    published_year: 2018,
    started_at: '2026-10-04',
    finished_at: null,
    format: 'ebook',
    language: 'Deutsch',
    genres: ['Sachbuch', 'Psychologie'],
    notes: 'Praktische Ideen zu Gewohnheiten und kleinen, konsequenten Veränderungen.',
    created_at: '2026-10-04T09:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441172719',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
    status: 'finished',
    rating: 5,
    pages: 688,
    current_page: 688,
    published_year: 1965,
    started_at: '2026-04-12',
    finished_at: '2026-05-03',
    format: 'ebook',
    language: 'Deutsch',
    genres: ['Science-Fiction', 'Klassiker'],
    notes: 'Ein faszinierendes Universum mit politischen und ökologischen Ebenen.',
    created_at: '2026-04-12T08:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    isbn: '9780062316097',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
    status: 'finished',
    rating: 4,
    pages: 464,
    current_page: 464,
    published_year: 2015,
    started_at: '2026-01-15',
    finished_at: '2026-02-02',
    format: 'ebook',
    language: 'Deutsch',
    genres: ['Sachbuch', 'Geschichte'],
    notes: '',
    created_at: '2026-01-15T09:00:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    title: 'Educated',
    author: 'Tara Westover',
    isbn: '9780399590504',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg',
    status: 'finished',
    rating: 5,
    pages: 352,
    current_page: 352,
    published_year: 2018,
    started_at: '2026-03-01',
    finished_at: '2026-03-18',
    format: 'ebook',
    language: 'Englisch',
    genres: ['Biografie'],
    notes: '',
    created_at: '2026-03-01T09:00:00Z',
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    title: 'The Midnight Library',
    author: 'Matt Haig',
    isbn: '9780525559474',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780525559474-L.jpg',
    status: 'finished',
    rating: 3,
    pages: 304,
    current_page: 304,
    published_year: 2020,
    started_at: '2026-06-04',
    finished_at: '2026-06-16',
    format: 'ebook',
    language: 'Englisch',
    genres: ['Roman', 'Fantasy'],
    notes: '',
    created_at: '2026-06-04T09:00:00Z',
  },
  {
    id: '66666666-6666-4666-8666-666666666666',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    isbn: '9780593318171',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780593318171-L.jpg',
    status: 'finished',
    rating: 4,
    pages: 320,
    current_page: 320,
    published_year: 2021,
    started_at: '2026-07-07',
    finished_at: '2026-07-26',
    format: 'ebook',
    language: 'Englisch',
    genres: ['Roman', 'Science-Fiction'],
    notes: '',
    created_at: '2026-07-07T09:00:00Z',
  },
  {
    id: '77777777-7777-4777-8777-777777777777',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    isbn: '9780593135204',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780593135204-L.jpg',
    status: 'finished',
    rating: 5,
    pages: 496,
    current_page: 496,
    published_year: 2021,
    started_at: '2026-08-04',
    finished_at: '2026-08-20',
    format: 'ebook',
    language: 'Deutsch',
    genres: ['Science-Fiction'],
    notes: '',
    created_at: '2026-08-04T09:00:00Z',
  },
  {
    id: '88888888-8888-4888-8888-888888888888',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    isbn: '9780374533557',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg',
    status: 'unread',
    rating: null,
    pages: 499,
    current_page: 0,
    published_year: 2011,
    started_at: null,
    finished_at: null,
    format: 'ebook',
    language: 'Englisch',
    genres: ['Sachbuch', 'Psychologie'],
    notes: '',
    created_at: '2026-09-02T09:00:00Z',
  },
  {
    id: '99999999-9999-4999-8999-999999999999',
    title: 'The Nickel Boys',
    author: 'Colson Whitehead',
    isbn: '9780385537070',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780385537070-L.jpg',
    status: 'finished',
    rating: 5,
    pages: 224,
    current_page: 224,
    published_year: 2019,
    started_at: '2026-09-04',
    finished_at: '2026-09-12',
    format: 'ebook',
    language: 'Englisch',
    genres: ['Roman', 'Geschichte'],
    notes: '',
    created_at: '2026-09-04T09:00:00Z',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    title: 'The Song of Achilles',
    author: 'Madeline Miller',
    isbn: '9780062060624',
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780062060624-L.jpg',
    status: 'wishlist',
    rating: null,
    pages: 378,
    current_page: 0,
    published_year: 2011,
    started_at: null,
    finished_at: null,
    format: 'ebook',
    language: 'Englisch',
    genres: ['Roman', 'Historisch'],
    notes: '',
    created_at: '2026-09-27T09:00:00Z',
  },
];
const state = {
  books: [],
  activeFilter: 'all',
  activeFormat: 'all',
  activeAuthor: 'all',
  searchQuery: '',
  sort: 'recent',
  currentView: 'library',
  statsYear: CURRENT_YEAR,
  activeBookId: null,
  supabase: null,
  user: null,
  syncMode: 'local',
  searchAbort: null,
  quotes: [],
  quoteTargetBookId: null,
  metadataBatchCursor: 0,
  metadataResult: null,
  metadataBookId: null,
  metadataCoverChoice: null,
  metadataBusy: false,
  metadataBatchBusy: false,
  metadataManualResults: [],
  metadataManualQuery: '',
  metadataManualBusy: false,
  metadataManualSearched: false,
  metadataManualError: '',
  metadataSelectedManually: false,
  metadataReplaceIdentity: false,
  metadataManualSeq: 0,
};
const confirmedBooks = new Map();
let writesInFlight = 0,
  writeEpoch = 0,
  foregroundRefresh = null,
  lastForegroundCheck = 0,
  refreshDeferred = false;
async function trackedWrite(fn) {
  writesInFlight++;
  writeEpoch++;
  try {
    return await fn();
  } finally {
    writesInFlight--;
    writeEpoch++;
    if (!writesInFlight && refreshDeferred && document.visibilityState === 'visible')
      queueMicrotask(() => void refreshOnForeground());
  }
}
function foregroundBlocked() {
  return (
    writesInFlight > 0 ||
    !!document.querySelector('.sheet.open') ||
    !!document.activeElement?.closest('input, textarea, select, [contenteditable="true"]') ||
    state.metadataBusy ||
    state.metadataBatchBusy ||
    state.metadataManualBusy
  );
}
async function refreshOnForeground() {
  if (document.visibilityState === 'hidden' || !state.user || !state.supabase) return false;
  if (foregroundBlocked()) {
    refreshDeferred = true;
    return false;
  }
  if (foregroundRefresh) return foregroundRefresh;
  const now = Date.now();
  if (now - lastForegroundCheck < 1500) return false; // visibility/focus/pageshow often fire together
  lastForegroundCheck = now;
  refreshDeferred = false;
  foregroundRefresh = pullFromSupabase({ background: true })
    .catch((error) => {
      console.warn('Vordergrund-Abgleich fehlgeschlagen', error);
      return false;
    })
    .finally(() => {
      foregroundRefresh = null;
    });
  return foregroundRefresh;
}
function enableForegroundSync() {
  lastForegroundCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshOnForeground();
  });
  window.addEventListener('focus', () => void refreshOnForeground());
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) void refreshOnForeground();
  });
  window.addEventListener('online', () => void refreshOnForeground());
  document.addEventListener('focusout', () => {
    if (refreshDeferred) queueMicrotask(() => void refreshOnForeground());
  });
}

const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)],
  esc = (v = '') =>
    String(v).replace(
      /[&<>'"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c],
    ),
  safeDate = (v) => (v ? new Date(`${v}T12:00:00`) : null),
  fmtDate = (v) =>
    v
      ? new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(
          safeDate(v),
        )
      : '–',
  uuid = () => {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    a[6] = (a[6] & 15) | 64;
    a[8] = (a[8] & 63) | 128;
    const h = [...a].map((x) => x.toString(16).padStart(2, '0')).join('');
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
  };
const cloud = !!CONFIG.supabaseUrl;
let loadSequence = 0,
  syncError = '',
  storageError = '',
  pending = [],
  locked = false;
const key = (name) => ownerKey(name, state.user?.id);
function readCache(name) {
  if (cloud && !state.user) return null;
  try {
    return localStorage.getItem(key(name));
  } catch {
    storageError = 'Gerätespeicher nicht verfügbar';
    return null;
  }
}
function loadLocal() {
  if (cloud && !state.user) return;
  try {
    const snapshot = JSON.parse(readCache('bookfolio-snapshot'));
    if (snapshot) {
      state.books = snapshot.books;
      state.quotes = snapshot.quotes;
      return;
    }
    if (!cloud) {
      state.books =
        JSON.parse(readCache(LOCAL_KEY)) ?? (CONFIG.useDemoData === false ? [] : structuredClone(demoBooks));
      state.quotes = JSON.parse(readCache(QUOTE_KEY)) || [];
    }
  } catch {
    storageError = 'Lokaler Stand nicht lesbar';
  }
}
function migrateOwnedLegacy(owner) {
  // Mixed or unowned local data stays untouched and is never displayed to a different account.
  try {
    if (readCache(RECOVERY_KEY)) return;
    const legacy = JSON.parse(localStorage.getItem(RECOVERY_KEY)) || {
      format: 'meine-bibliothek-v06',
      books: JSON.parse(localStorage.getItem(LOCAL_KEY)) || [],
      quotes: JSON.parse(localStorage.getItem(QUOTE_KEY)) || [],
    };
    const rows = [...legacy.books, ...legacy.quotes];
    if (rows.length && rows.every((row) => row.user_id === owner))
      localStorage.setItem(key(RECOVERY_KEY), JSON.stringify(legacy));
  } catch {
    storageError = 'Altdaten konnten nicht geprüft werden';
  }
}
function saveLocal() {
  if (locked || (cloud && !state.user)) return false;
  try {
    localStorage.setItem(
      key('bookfolio-snapshot'),
      JSON.stringify({ books: state.books, quotes: state.quotes }),
    );
    storageError = '';
    return true;
  } catch {
    storageError = 'Gerätespeicher voll oder gesperrt. Lokale Kopie fehlt.';
    toast(storageError);
    updateSyncCard();
    return false;
  }
}
function requireAccount() {
  if (locked || (cloud && !state.user)) {
    toast('Bitte zuerst anmelden');
    return false;
  }
  return true;
}
function clearSession() {
  locked = true;
  loadSequence++;
  try {
    localStorage.removeItem('bookfolio-login-email');
  } catch {}
  state.user = null;
  state.books = [];
  state.quotes = [];
  confirmedBooks.clear();
  pending = [];
  document.body.replaceChildren(document.createTextNode('Konto wird gewechselt …'));
  location.reload();
}
async function signOut() {
  try {
    const { error } = await state.supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
    if (!locked) clearSession();
  } catch {
    if (!locked) toast('Abmelden fehlgeschlagen. Bitte erneut versuchen.');
  }
}
async function activate(user) {
  if (locked) return;
  if (state.user) return state.user.id !== user.id ? clearSession() : undefined;
  state.user = user;
  migrateOwnedLegacy(user.id);
  loadLocal();
  for (const b of state.books) confirmedBooks.set(b.id, structuredClone(b));
  renderAll();
  const owner = user.id;
  try {
    const queue = await drafts(owner);
    if (state.user?.id !== owner) return;
    pending = queue;
  } catch {
    storageError = 'Offline-Entwürfe nicht verfügbar';
  }
  await pullFromSupabase();
}

function toast(m) {
  if (locked) return;
  const e = $('#toast');
  e.textContent = m;
  e.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove('show'), 2200);
}
async function initSupabase() {
  if (!cloud) return;
  try {
    const { createClient } = await import(SUPABASE_JS_URL);
    state.supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    const { data, error } = await state.supabase.auth.getSession();
    if (error) throw error;
    state.supabase.auth.onAuthStateChange((event, session) => {
      if (locked) return;
      if (state.user && state.user.id !== session?.user?.id) {
        clearSession();
        return;
      }
      if (session?.user && !state.user)
        setTimeout(() => {
          if (!state.user && !locked) void activate(session.user);
        }, 0);
    });
    if (data.session?.user) await activate(data.session.user);
  } catch {
    syncError = 'Anmeldung nicht verfügbar';
  }
  if (!locked) updateSyncCard();
}
// Supabase is authoritative for an authenticated account. Never silently re-upload
// local items: a missing server row may mean the user deleted it on another device.
function sameLocalRecords(left, right) {
  const tidy = (items) =>
    (items || [])
      .map((item) => {
        const copy = { ...item };
        delete copy.user_id;
        delete copy.updated_at;
        return copy;
      })
      .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return JSON.stringify(tidy(left)) === JSON.stringify(tidy(right));
}
function saveRecoveryIfNeeded(oldBooks, oldQuotes, newBooks, newQuotes) {
  if (!oldBooks.length && !oldQuotes.length) return;
  if (sameLocalRecords(oldBooks, newBooks) && sameLocalRecords(oldQuotes, newQuotes)) return;
  try {
    // Never overwrite an older recovery snapshot without an explicit export.
    if (readCache(RECOVERY_KEY)) return;
    localStorage.setItem(
      key(RECOVERY_KEY),
      JSON.stringify({
        format: 'meine-bibliothek-v06',
        books: oldBooks,
        quotes: oldQuotes,
        recovered_at: new Date().toISOString(),
      }),
    );
    if (oldBooks.length || oldQuotes.length) toast('Älterer lokaler Stand als Sicherung erhalten');
  } catch (error) {
    console.warn('Rettungskopie konnte nicht erstellt werden', error);
    toast('Lokale Abweichungen: bitte Komplett-Backup sichern');
  }
}
function exportLocalRecovery() {
  const raw = readCache(RECOVERY_KEY);
  if (!raw) {
    toast('Keine lokale Rettungskopie vorhanden');
    return;
  }
  saveDownload('bookfolio-lokale-rettung.json', raw, 'application/json;charset=utf-8');
}
async function pullFromSupabase({ background = false } = {}) {
  if (background && foregroundBlocked()) {
    refreshDeferred = true;
    return false;
  }
  const epoch = writeEpoch;
  if (!state.supabase || !state.user) return false;
  const owner = state.user.id,
    seq = ++loadSequence;
  let result;
  try {
    result = await loadLibrary(state.supabase, CONFIG.tableName || 'books', owner);
  } catch {
    if (seq !== loadSequence || owner !== state.user?.id) return false;
    syncError = 'Abgleich fehlgeschlagen · letzter Stand bleibt erhalten';
    if (!background) toast(syncError);
    updateSyncCard();
    return false;
  }
  if (seq !== loadSequence || owner !== state.user?.id) return false;
  if (writeEpoch !== epoch || writesInFlight || (background && foregroundBlocked())) {
    refreshDeferred = true;
    return false;
  }
  const remoteBooks = result.books.map(normalizeBook),
    remoteQuotes = result.quotes;
  syncError = '';
  // Once synchronized, an earlier server snapshot is not an unsaved local edit.
  // A remote deletion therefore must not create a misleading recovery backup.
  if (state.syncMode !== 'supabase')
    saveRecoveryIfNeeded(state.books, state.quotes, remoteBooks, remoteQuotes);
  const booksChanged = !sameLocalRecords(state.books, remoteBooks);
  const quotesChanged = !sameLocalRecords(state.quotes, remoteQuotes);
  if (!background || booksChanged || quotesChanged) {
    state.books = remoteBooks;
    state.quotes = remoteQuotes;
  }
  state.syncMode = 'supabase';
  confirmedBooks.clear();
  for (const b of remoteBooks) confirmedBooks.set(b.id, structuredClone(b));
  saveLocal();
  if (!background || booksChanged || quotesChanged) renderAll();
  else updateSyncCard();
  return true;
}
async function persistBook(book) {
  return trackedWrite(() => persistBookCore(book));
}
async function persistBookCore(book) {
  if (locked || !state.books.includes(book)) {
    toast('Buch wurde inzwischen geändert · bitte neu öffnen');
    return false;
  }
  const owner = state.user?.id,
    base = confirmedBooks.get(book.id);
  const rollback = () => {
    if (locked) return;
    if (base) Object.assign(book, structuredClone(base));
    else state.books = state.books.filter((b) => b !== book);
    renderAll();
  };
  if (!requireAccount()) {
    rollback();
    return false;
  }
  if (!cloud) {
    if (!saveLocal()) {
      rollback();
      return false;
    }
    confirmedBooks.set(book.id, structuredClone(book));
    return true;
  }
  if (state.syncMode !== 'supabase' && !base) {
    rollback();
    toast('Zuerst Serverbestand laden');
    return false;
  }
  const next = structuredClone(book);
  try {
    const saved = await writeBook(
      state.supabase,
      CONFIG.tableName || 'books',
      owner,
      base,
      next,
      normalizeBook,
    );
    if (locked || owner !== state.user?.id) return false;
    Object.assign(book, normalizeBook(saved));
    confirmedBooks.set(book.id, structuredClone(book));
    saveLocal();
    updateSyncCard();
    return true;
  } catch (error) {
    if (locked || owner !== state.user?.id) return false;
    rollback();
    try {
      const draft = { key: uuid(), owner, base, next };
      await drafts(owner, 'put', draft);
      pending.push(draft);
      toast('Nicht übertragen · Entwurf in Einstellungen');
    } catch {
      toast('Speichern fehlgeschlagen · Eingabe sichern!');
    }
    syncError = 'Änderung nicht übertragen';
    updateSyncCard();
    return false;
  }
}
async function retryDraft(id) {
  const draft = pending.find((d) => d.key === id);
  if (!draft || !(await pullFromSupabase())) return;
  const { base, next, owner } = draft,
    remote = confirmedBooks.get(next.id);
  try {
    let value = next;
    if (base) {
      try {
        value = mergeChanges(base, changes(base, next), remote);
      } catch (error) {
        if (!remote) throw error;
        const conflicts = Object.keys(changes(base, next)).filter(
          (k) => !same(base[k], remote[k]) && !same(next[k], remote[k]),
        );
        if (
          !confirm(
            conflicts.map((k) => k + '\nServer: ' + remote[k] + '\nEntwurf: ' + next[k]).join('\n\n') +
              '\nEntwurfswerte übernehmen?',
          )
        )
          return;
        value = { ...remote, ...changes(base, next) };
      }
    } else if (remote && Object.keys(changes(remote, next)).length)
      throw Error('ID-Konflikt. Entwurf bitte sichern.');
    await trackedWrite(() =>
      writeBook(state.supabase, CONFIG.tableName || 'books', owner, remote, value, normalizeBook),
    );
    await discardDraft(draft);
    await pullFromSupabase();
  } catch (e) {
    toast(e.message || 'Entwurf nicht übertragen');
  }
}
async function discardDraft(draft) {
  await drafts(draft.owner, 'delete', draft);
  pending = pending.filter((d) => d !== draft);
  updateSyncCard();
}

async function removeBook(id) {
  return trackedWrite(() => removeBookCore(id));
}
async function removeBookCore(id) {
  const book = state.books.find((b) => b.id === id);
  if (!book) return false;
  if (state.supabase && state.user) {
    if (state.syncMode !== 'supabase') {
      toast('Serverdaten noch nicht geladen · Löschen gesperrt');
      return false;
    }
    let error;
    try {
      ({ error } = await state.supabase
        .from(CONFIG.tableName || 'books')
        .delete()
        .eq('id', id)
        .eq('updated_at', confirmedBooks.get(id)?.updated_at)
        .select('id')
        .single());
    } catch (err) {
      error = err;
    }
    if (error) {
      console.warn('Buch löschen fehlgeschlagen', error);
      toast('Löschen online fehlgeschlagen · Buch bleibt erhalten');
      return false;
    }
  }
  const old = [state.books, state.quotes];
  state.books = state.books.filter((b) => b.id !== id);
  state.quotes = state.quotes.filter((q) => q.book_id !== id);
  if (!saveLocal() && !cloud) {
    [state.books, state.quotes] = old;
    return false;
  }
  confirmedBooks.delete(id);
  closeOverlays();
  renderAll();
  toast('Buch gelöscht');
  return true;
}
function filteredBooks() {
  let b = [...state.books];
  if (state.activeFilter !== 'all') b = b.filter((x) => x.status === state.activeFilter);
  if (state.activeFormat !== 'all') b = b.filter((x) => x.format === state.activeFormat);
  if (state.activeAuthor !== 'all')
    b = b.filter(
      (x) =>
        (x.author || '').trim().toLocaleLowerCase('de-DE') === state.activeAuthor.toLocaleLowerCase('de-DE'),
    );
  const q = state.searchQuery.trim().toLowerCase();
  if (q)
    b = b.filter((x) =>
      [x.title, x.author, ...(x.genres || [])].some((y) =>
        String(y || '')
          .toLowerCase()
          .includes(q),
      ),
    );
  b.sort((a, c) =>
    state.sort === 'title'
      ? a.title.localeCompare(c.title, 'de')
      : state.sort === 'author'
        ? (a.author || '').localeCompare(c.author || '', 'de')
        : state.sort === 'rating'
          ? (c.rating || 0) - (a.rating || 0)
          : state.sort === 'finished'
            ? String(c.finished_at || '').localeCompare(String(a.finished_at || ''))
            : String(c.created_at || '').localeCompare(String(a.created_at || '')),
  );
  return b;
}
function renderStats() {
  renderStatistics({ state, $, esc, coverImg, safeDate, MONTHS, GENRE_COLORS });
}
function renderAll() {
  renderLibrary();
  renderStats();
  updateNav();
  updateSyncCard();
}
function fallbackCover(book) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="100%" height="100%" fill="#d8c8b8"/><text x="50%" y="45%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#604a3b">${(book.title || 'Buch').replace(/[&<>]/g, '')}</text></svg>`)}`;
}
function coverImg(b, c = '') {
  const f = fallbackCover(b);
  return `<img loading="lazy" decoding="async" class="${c}" src="${esc(b.cover_url || f)}" alt="Cover von ${esc(b.title)}" referrerpolicy="no-referrer" data-fallback="${esc(f)}">`;
}
const layoutKey = 'bookfolio-library-layout';
const progressKey = 'bookfolio-show-progress';
let showProgress = false;
let layout = 'grid';
try {
  showProgress = localStorage.getItem(progressKey) === 'true';
  if (localStorage.getItem(layoutKey) === 'list') layout = 'list';
} catch {
  /* The switch also works without persistent storage. */
}

function chooseLayout(next) {
  layout = next;
  try {
    localStorage.setItem(layoutKey, next);
  } catch {
    toast('Ansicht nur für diese Sitzung geändert');
  }
  renderLibrary();
}

function pageNumber(value, pages) {
  return Math.max(0, Math.min(pages, Math.round(Number(value) || 0)));
}

// A square image may contain a portrait cover with transparent side margins.
// Only enlarge it if both outside strips are fully transparent.
const coverFits = new Map();
async function fitCurrentCover(image) {
  if (image.naturalWidth !== image.naturalHeight || !image.naturalWidth || image.naturalWidth > 2048) return;
  const url = image.currentSrc;
  if (!coverFits.has(url)) {
    if (coverFits.size >= 50) coverFits.clear();
    coverFits.set(
      url,
      hasTransparentSides(image).catch(() => false),
    );
  }
  if (!(await coverFits.get(url)) || !image.isConnected || image.currentSrc !== url) return;
  image.classList.add('transparent-sides');
  // Apply the same fit to this book's grid thumbnail without another request.
  const id = image.closest('[data-book-id]').dataset.bookId;
  const thumbnail = document.querySelector(`#bookGrid [data-book-id="${CSS.escape(id)}"] img`);
  if (thumbnail?.src === url) thumbnail.classList.add('transparent-sides');
}

async function hasTransparentSides(image) {
  const url = new URL(image.currentSrc);
  if (url.protocol === 'https:' && url.origin !== location.origin) {
    // Reuse the same artwork only if the server allows pixel inspection.
    image = new Image();
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.src = url.href;
    await image.decode();
  }
  const size = image.naturalWidth;
  if (size !== image.naturalHeight || size > 2048) return false;
  const strip = Math.ceil(size / 6);
  const canvas = document.createElement('canvas');
  canvas.width = strip;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  for (const x of [0, size - strip]) {
    ctx.drawImage(image, -x, 0);
    const pixels = ctx.getImageData(0, 0, strip, size).data;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return false;
  }
  return true;
}

function progress(book, compact = false) {
  const pages = Number(book.pages);
  const date = book.started_at ? `<span class="status-date">Seit ${fmtDate(book.started_at)}</span>` : '';
  if (!showProgress || !Number.isSafeInteger(pages) || pages <= 0)
    return compact || !date ? '' : `<div class="journal-status date-only">${date}</div>`;
  const page = pageNumber(book.current_page, pages);
  const pct = Math.round((page * 100) / pages);
  if (compact)
    return `<div class="progress-track" role="progressbar" aria-label="Lesefortschritt" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>`;
  return `<div class="journal-status page-controls" data-quick-control="${esc(book.id)}">
    <div class="journal-progress">${date}<strong>${pct} %</strong></div>
    <input id="pageRange" aria-label="Lesefortschritt" type="range" min="0" max="${pages}" step="1" value="${page}" aria-valuetext="Seite ${page} von ${pages}">
    <label class="page-entry">Seite <input data-quick-page type="number" inputmode="numeric" min="0" max="${pages}" value="${page}" aria-label="Aktuelle Seite"> von ${pages}</label>
  </div>`;
}

function previewPage(input) {
  const box = input.closest('[data-quick-control]');
  const range = box.querySelector('input[type=range]');
  const pages = Number(range.max);
  const page = pageNumber(input.value, pages);
  if (input !== range) range.value = page;
  range.setAttribute('aria-valuetext', `Seite ${page} von ${pages}`);
  if (input === range) box.querySelector('[data-quick-page]').value = page;
  box.querySelector('strong').textContent = Math.round((page * 100) / pages) + ' %';
  return page;
}

function listInfo(book, count) {
  const facts = [STATUS_LABELS[book.status]];
  if (count) facts.push(count === 1 ? '1 Zitat' : count + ' Zitate');
  if (book.notes?.trim()) facts.push('Notiz');
  return esc(facts.join(' · '));
}
function renderLibrary() {
  const year = CURRENT_YEAR,
    done = state.books.filter((b) => completedIn(b, year)).length;
  $('#libraryMeta').textContent =
    `${state.books.length} ${state.books.length === 1 ? 'Buch' : 'Bücher'} · ${done} dieses Jahr gelesen`;
  const authorBar = $('#activeAuthorBar');
  authorBar.classList.toggle('hidden', state.activeAuthor === 'all');
  authorBar.innerHTML =
    state.activeAuthor === 'all'
      ? ''
      : `<span>Autorfilter:</span><button data-action="clear-author" aria-label="Autorfilter entfernen">${esc(state.activeAuthor)} ×</button>`;
  $$('[data-layout]').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(btn.dataset.layout === layout)),
  );
  const more = $('#moreStatuses');
  more.value = [...more.options].some((option) => option.value === state.activeFilter)
    ? state.activeFilter
    : '';
  more.classList.toggle('active', !!more.value);
  $$('#statusFilters [data-filter]').forEach((btn) => {
    const active = btn.dataset.filter === state.activeFilter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const reading = state.books.filter((b) => b.status === 'reading').slice(0, 3);
  $('#currentReadingSection').classList.toggle(
    'hidden',
    !reading.length ||
      state.activeFilter !== 'all' ||
      state.activeAuthor !== 'all' ||
      state.activeFormat !== 'all' ||
      !!state.searchQuery,
  );
  $('#currentReadingCards').innerHTML = reading
    .map(
      (b) => `
 <article class="current-card" data-book-id="${esc(b.id)}">
 <div class="current-cover">${coverImg(b)}</div>
 <div class="current-card-main">
 <h3><button class="current-title" data-book-id="${esc(b.id)}">${esc(b.title)}</button></h3>
 <p class="author">${esc(b.author || '')}</p>${progress(b, true)}</div></article>`,
    )
    .join('');
  const books = filteredBooks();
  const list = layout === 'list',
    counts = new Map();
  if (list) for (const q of state.quotes) counts.set(q.book_id, (counts.get(q.book_id) || 0) + 1);
  $('#bookGrid').classList.toggle('book-list', list);
  $('#bookGrid').innerHTML = books
    .map(
      (b) => `
 <button type="button" class="book-card" data-book-id="${esc(b.id)}">
 <span class="cover-wrap">${coverImg(b)}</span>
 <span class="card-copy"><strong>${esc(b.title)}</strong><span>${esc(b.author || '')}</span>
 ${list ? `<small>${listInfo(b, counts.get(b.id))}</small>` : ''}</span>
 ${list && b.rating ? `<span class="list-rating" aria-label="${Number(b.rating).toLocaleString('de-DE')} von 5 Sternen">${starText(b.rating)}</span>` : ''}</button>`,
    )
    .join('');
  $('#emptyState').classList.toggle('hidden', !!books.length);
}
function openBook(id) {
  state.activeBookId = id;
  renderDetail();
  openSheet('#detailSheet');
}
function renderSummarySection(b) {
  const { text: value, omittedIntro } = prepareDescriptionForDisplay(b.description, b.description_source);
  if (!value) return '';
  const source = String(b.description_source || '').trim();
  const isCatalogSource = ['Google Books', 'Open Library', 'Apple Books'].includes(source);
  // Link to the catalog record is useful even when the short description was
  // written by Bookfolio. In that case it must NOT be labelled as its source.
  let safeUrl = '';
  try {
    const u = new URL(b.description_source_url || '');
    if (u.protocol === 'https:' && !u.username && !u.password) safeUrl = u.href;
  } catch {}
  const sourceLink = isCatalogSource
    ? safeUrl
      ? `Quelle: <a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">${esc(source)} ↗</a>`
      : `Quelle: ${esc(source)}`
    : safeUrl && source !== 'Eigener Text'
      ? `<a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">Buchdetails ansehen ↗</a>`
      : '';
  const provenance = sourceLink ? `<p class="summary-source" id="bookSummarySource">${sourceLink}</p>` : '';
  const promoDetails = omittedIntro
    ? `<details class="summary-promotional"><summary>Auszeichnungen &amp; Pressestimmen anzeigen</summary><p>${esc(omittedIntro)}</p></details>`
    : '';
  return `<section class="detail-block book-summary"><h3>Kurzinhalt</h3>
 <div id="bookSummaryText"><p class="summary-text">${esc(value)}</p></div>
 <button class="text-button summary-more hidden" data-action="expand-summary" aria-controls="bookSummaryText" aria-expanded="false">Mehr anzeigen</button>
 ${promoDetails}${provenance}</section>`;
}

// Observe the unabridged paragraph, even while its parent clips the preview.
const summarySize = new ResizeObserver(([entry]) => {
  const paragraph = entry.target;
  if (!paragraph.isConnected || !entry.contentRect.width) return;
  const style = getComputedStyle(paragraph);
  const limit = Number(style.getPropertyValue('--summary-lines')) * parseFloat(style.lineHeight);
  const overflows = entry.contentRect.height > limit + 1;
  const button = $('.book-summary .summary-more');
  const collapsed = overflows && button.getAttribute('aria-expanded') !== 'true';
  paragraph.parentElement.classList.toggle('is-collapsed', collapsed);
  button.classList.toggle('hidden', !overflows);
  $('#bookSummarySource')?.classList.toggle('hidden', collapsed);
});
function renderReviewsSection(book) {
  const link = perlentaucherLinkForBook(book);
  return `<section class="detail-block book-reviews"><h3>Rezensionen</h3><a class="book-review-link" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${link.direct ? 'Rezensionsnotizen auf Perlentaucher lesen' : 'Auf Perlentaucher nach Rezensionen suchen'} (neuer Tab)"><span><strong>${link.direct ? 'Perlentaucher' : 'Auf Perlentaucher suchen'}</strong><small>${link.direct ? 'Pressestimmen und Rezensionsnotizen' : 'Suche nach Titel und Autor · kein Treffer bestätigt'}</small></span><span class="book-review-arrow" aria-hidden="true">↗</span></a></section>`;
}
function renderDetail() {
  const b = state.books.find((x) => x.id === state.activeBookId);
  if (!b) return;
  const stars = starText(b.rating),
    tags = (b.genres || []).map((g) => `<span class="tag">${esc(g)}</span>`).join('');
  const options = Object.entries(STATUS_LABELS)
    .filter(([k]) => k !== 'all')
    .map(([k, v]) => `<option value="${k}" ${k === b.status ? 'selected' : ''}>${v}</option>`)
    .join('');
  $('#detailContent').innerHTML = `
 <div class="journal-bar"><button data-action="close-detail"><svg class="journal-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${state.currentView === 'stats' ? 'Statistik' : 'Bibliothek'}</button><div class="book-menu-area"><button class="icon-button" data-action="book-menu-toggle" aria-label="Buchmenü öffnen">•••</button><div class="book-menu hidden" id="bookMenu"><button data-meta-action="open" type="button">Cover &amp; Buchdaten ergänzen</button><button data-action="edit-book" type="button">Bearbeiten</button></div></div></div>
 <div class="journal-head">
 <div class="journal-intro">${coverImg(b, 'journal-cover')}
 <div><p class="eyebrow">${esc([b.genres?.[0] || FORMAT_LABELS[b.format], b.published_year].filter(Boolean).join(' · '))}</p>
 <h2 class="${/\S{14,}/.test(b.title) ? 'long-word' : ''}">${esc(b.title)}</h2>
 ${b.author ? `<button class="author-link" data-author-open="${encodeURIComponent(b.author)}">${esc(b.author)}</button>` : ''}
 <div class="rating-line" role="img" aria-label="${b.rating ? Number(b.rating).toLocaleString('de-DE') + ' von 5 Sternen' : 'Noch nicht bewertet'}">${stars}${b.rating ? ` <span>${Number(b.rating).toLocaleString('de-DE')} / 5</span>` : ''}</div>
 <div class="status-picker"><svg class="journal-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14"/></svg><select id="readingStatus" aria-label="Lesestatus">${options}</select>
 <svg class="journal-icon status-arrows" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></div>
 </div></div>
 ${b.status === 'reading' ? progress(b) : ''}
 </div>
 <div class="journal-body">
 ${renderSummarySection(b)}
 <section class="journal-notes"><h3>Meine Notizen<button aria-label="Notizen bearbeiten" data-action="edit-notes"><svg class="journal-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4"/></svg></button></h3>
 <p>${esc(b.notes || 'Noch keine Notizen.')}</p></section>
 ${renderQuotePreview(b)}
 ${tags ? `<div class="tag-row">${tags}</div>` : ''}
 <details class="bibliography"><summary>Buchinformationen</summary><dl class="detail-facts"><div class="fact-row"><dt>Startdatum</dt><dd>${fmtDate(b.started_at)}</dd></div><div class="fact-row"><dt>Enddatum</dt><dd>${fmtDate(b.finished_at)}</dd></div><div class="fact-row"><dt>Seitenzahl</dt><dd>${b.pages || '–'}</dd></div><div class="fact-row"><dt>Format</dt><dd>${esc(FORMAT_LABELS[b.format] || b.format || '–')}</dd></div><div class="fact-row"><dt>Sprache</dt><dd>${esc(b.language || '–')}</dd></div><div class="fact-row"><dt>Erscheinungsjahr</dt><dd>${b.published_year || '–'}</dd></div><div class="fact-row"><dt>ISBN</dt><dd>${esc(b.isbn || '–')}</dd></div></dl></details>
 ${renderReviewsSection(b)}
 <div class="detail-actions"><button class="small-button" data-meta-action="open">Buchdaten ergänzen</button><button class="small-button" data-action="edit-book">Bearbeiten</button><button class="small-button" data-action="mark-finished">Als gelesen markieren</button><button class="small-button danger-button" data-action="delete-book">Löschen</button></div>
 </div>`;
  summarySize.disconnect();
  const paragraph = $('.book-summary .summary-text');
  if (paragraph) summarySize.observe(paragraph);
}
function editBookInline() {
  $('#detailSheet').scrollTop = 0;
  const b = state.books.find((x) => x.id === state.activeBookId);
  if (!b) return;
  const commonTags = [
      'Roman',
      'Sachbuch',
      'Geschichte',
      'Politik',
      'Biografie',
      'Science-Fiction',
      'Fantasy',
      'Krimi',
      'Psychologie',
      'Gesellschaft',
      'Wissenschaft',
      'Reise',
      'Klassiker',
      'Gegenwart',
      'USA',
      'Deutschland',
    ],
    knownTags = [...new Set([...commonTags, ...state.books.flatMap((x) => x.genres || [])])].sort((a, c) =>
      a.localeCompare(c, 'de'),
    ),
    selectedTags = [...(b.genres || [])];
  $('#detailContent').innerHTML =
    `<div class="sheet-header"><div><p class="eyebrow">Buch bearbeiten</p><h2>${esc(b.title)}</h2></div><button class="icon-button" data-action="detail-back">×</button></div><form id="editBookForm" class="manual-form"><label>Titel<input name="title" value="${esc(b.title)}" required></label><label>Autor<input name="author" value="${esc(b.author || '')}"></label><label>Status<select name="status" class="select-field">${Object.entries(
      STATUS_LABELS,
    )
      .filter(([k]) => k !== 'all')
      .map(([k, v]) => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${v}</option>`)
      .join(
        '',
      )}</select></label><div class="rating-field"><span class="field-label">Bewertung</span><select class="select-field" name="rating" aria-label="Bewertung"><option value="">Noch nicht bewertet</option>${[
      ...new Set([
        ...Array.from({ length: 10 }, (_, i) => (i + 1) / 2),
        ...(b.rating != null ? [Number(b.rating)] : []),
      ]),
    ]
      .sort((a, b) => a - b)
      .map(
        (n) =>
          `<option value="${n}" ${n === b.rating ? 'selected' : ''}>${starText(n)} · ${n.toLocaleString('de-DE')}</option>`,
      )
      .join(
        '',
      )}</select></div><div class="form-grid-two date-grid"><label>Startdatum<input name="started_at" type="date" value="${b.started_at || ''}"></label><label>Enddatum<input name="finished_at" type="date" value="${b.finished_at || ''}"></label></div><div class="form-grid-two"><label>Seitenzahl<input name="pages" type="number" min="0" value="${b.pages || ''}"></label>${showProgress ? `<label>Aktuelle Seite<input name="current_page" type="number" min="0" value="${b.current_page || 0}"></label>` : ''}</div><div class="form-grid-two"><label>Format<select name="format" class="select-field">${Object.entries(
      FORMAT_LABELS,
    )
      .map(([k, v]) => `<option value="${k}" ${b.format === k ? 'selected' : ''}>${v}</option>`)
      .join(
        '',
      )}</select></label><label>Sprache<input name="language" value="${esc(b.language || '')}"></label></div><div class="tag-field"><span class="field-label">Schlagwörter <small>optional</small></span><div id="tagEditor" class="tag-editor"><div id="editTagChips" class="tag-editor-chips"></div><input id="editTagInput" type="text" autocomplete="off" placeholder="Tippen und Enter …"></div><div id="tagSuggestions" class="tag-suggestions hidden"></div></div><label>Kurzinhalt <small>(optional, öffentliches Buchwissen)</small><textarea name="description" rows="4" placeholder="Kurze Inhaltsangabe …">${esc(normalizeBookDescription(b.description))}</textarea></label><label>Notizen<textarea name="notes" rows="4">${esc(b.notes || '')}</textarea></label><div class="form-actions"><button class="primary-button compact-save" type="submit">Speichern</button></div></form>`;
  const form = $('#editBookForm'),
    tagInput = $('#editTagInput'),
    tagChips = $('#editTagChips'),
    tagSuggestions = $('#tagSuggestions');
  function renderTags() {
    tagChips.innerHTML = selectedTags
      .map(
        (tag, i) =>
          `<span class="editable-tag">${esc(tag)}<button type="button" data-remove-tag="${i}" aria-label="${esc(tag)} entfernen">×</button></span>`,
      )
      .join('');
  }
  function hideTagSuggestions() {
    tagSuggestions.classList.add('hidden');
    tagSuggestions.innerHTML = '';
  }
  function showTagSuggestions() {
    const q = tagInput.value.trim().toLowerCase(),
      matches = knownTags
        .filter(
          (tag) =>
            !selectedTags.some((x) => x.toLowerCase() === tag.toLowerCase()) &&
            (!q || tag.toLowerCase().includes(q)),
        )
        .slice(0, 6),
      typed = tagInput.value.trim(),
      custom =
        typed &&
        !knownTags.some((tag) => tag.toLowerCase() === typed.toLowerCase()) &&
        !selectedTags.some((tag) => tag.toLowerCase() === typed.toLowerCase())
          ? typed
          : '';
    const items = [...(custom ? [custom] : []), ...matches];
    if (!items.length) {
      hideTagSuggestions();
      return;
    }
    tagSuggestions.innerHTML = items
      .map(
        (tag, i) =>
          `<button type="button" data-tag-suggestion="${esc(tag)}">${i === 0 && custom ? '＋ ' : ''}${esc(tag)}</button>`,
      )
      .join('');
    tagSuggestions.classList.remove('hidden');
  }
  function addTag(value) {
    const tag = String(value || '')
      .trim()
      .replace(/^,+|,+$/g, '');
    if (!tag) return;
    if (!selectedTags.some((x) => x.toLowerCase() === tag.toLowerCase())) selectedTags.push(tag);
    tagInput.value = '';
    renderTags();
    hideTagSuggestions();
  }
  tagInput.addEventListener('input', showTagSuggestions);
  tagInput.addEventListener('focus', showTagSuggestions);
  tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput.value);
    } else if (e.key === 'Backspace' && !tagInput.value && selectedTags.length) {
      selectedTags.pop();
      renderTags();
    }
  });
  tagSuggestions.addEventListener('mousedown', (e) => {
    const btn = e.target.closest('[data-tag-suggestion]');
    if (btn) {
      e.preventDefault();
      addTag(btn.dataset.tagSuggestion);
      tagInput.focus();
    }
  });
  tagChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-tag]');
    if (btn) {
      selectedTags.splice(Number(btn.dataset.removeTag), 1);
      renderTags();
      showTagSuggestions();
    }
  });
  renderTags();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('status') === 'finished' && !f.get('finished_at')) f.set('finished_at', today());
    if (f.get('finished_at') && f.get('started_at') > f.get('finished_at')) {
      toast('Enddatum liegt vor dem Startdatum');
      return;
    }
    if (
      b.finished_at &&
      f.get('status') !== 'finished' &&
      b.status === 'finished' &&
      !confirm('Das Buch zählt nicht mehr zur Jahresstatistik. Weiter?')
    )
      return;
    Object.assign(b, {
      title: f.get('title').trim(),
      author: f.get('author').trim(),
      status: f.get('status'),
      rating: f.get('rating') ? Number(f.get('rating')) : null,
      started_at: f.get('started_at') || null,
      finished_at: f.get('finished_at') || null,
      pages: f.get('pages') ? Number(f.get('pages')) : null,
      current_page: f.has('current_page') ? Number(f.get('current_page') || 0) : b.current_page,
      format: f.get('format'),
      language: f.get('language').trim(),
      genres: selectedTags,
      notes: f.get('notes').trim(),
    });
    const newDescription = String(f.get('description') || '').trim();
    if (newDescription !== normalizeBookDescription(b.description)) {
      b.description = newDescription;
      b.description_source = newDescription ? 'Eigener Text' : '';
      b.description_source_url = '';
    }
    if (await persistBook(b)) {
      renderAll();
      renderDetail();
      toast('Gespeichert');
    }
  });
}
function today() {
  const now = new Date();
  return new Date(+now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
async function setStatus(status) {
  const b = state.books.find((x) => x.id === state.activeBookId);
  if (!b) return;
  const patch = statusPatch(b, status, today());
  if (patch.finished_at && b.started_at > patch.finished_at) {
    toast('Bitte zuerst Startdatum prüfen');
    renderDetail();
    return;
  }
  if (
    b.status === 'finished' &&
    status !== 'finished' &&
    b.finished_at &&
    !confirm(
      'Das frühere Enddatum bleibt erhalten. Das Buch zählt erst mit Status Gelesen wieder zur Statistik. Weiter?',
    )
  ) {
    renderDetail();
    return;
  }
  Object.assign(b, patch);
  await persistBook(b);
  renderAll();
  renderDetail();
}
function showView(v) {
  state.currentView = v;
  $$('.view').forEach((x) => x.classList.remove('active'));
  $(`#${v}View`).classList.add('active');
  updateNav();
  scrollTo({ top: 0, behavior: 'smooth' });
}
function updateNav() {
  $$('.nav-item[data-nav]').forEach((n) => n.classList.toggle('active', n.dataset.nav === state.currentView));
}
function closeOverlays(h = true) {
  hideDialogs(h);
  if (h && refreshDeferred) queueMicrotask(() => void refreshOnForeground());
}
function switchAddMode(m) {
  $$('.segment').forEach((s) => s.classList.toggle('active', s.dataset.addMode === m));
  $$('.add-panel').forEach((p) => p.classList.remove('active'));
  $(`#add${m[0].toUpperCase() + m.slice(1)}Panel`).classList.add('active');
}
function renderSearchResults(results) {
  const box = $('#searchResults');
  box._results = results;
  box._coverVariants = null;
  const list = results.length
    ? results
        .map(
          (r, i) =>
            `<button type="button" class="search-result" data-result-index="${i}" aria-label="${esc(r.title)} von ${esc(r.author)} auswählen">${coverImg(r)}<span><strong class="search-result-title">${esc(r.title)}</strong><span class="search-result-author">${esc(r.author)}</span><span class="search-result-meta">${r.published_year || '–'}${r.pages ? ` · ${r.pages} Seiten` : ''}${r._edition_count > 1 ? ` · ${r._edition_count} Auflagen` : ''}${r.source ? ` · ${esc(r.source)}` : ''}${r.description ? ' · mit Kurzinhalt' : ''}</span></span><span class="chev" aria-hidden="true">›</span></button>`,
        )
        .join('')
    : '<p class="hint">Kein passender Katalogeintrag gefunden.</p>';
  box.innerHTML =
    list +
    `<div class="catalog-fallback"><p class="hint">Dein Buch ist nicht dabei? Suche gezielt nach dem Titel oder der ISBN, statt nur nach dem Autor.</p><button class="small-button" type="button" data-add-mode="manual">Buch ohne Katalogtreffer anlegen</button></div>`;
}
async function searchCatalog(q) {
  const box = $('#searchResults');
  if (q.trim().length < 2) {
    state.searchAbort?.abort();
    box.innerHTML = '<p class="hint">Tippe mindestens zwei Zeichen ein.</p>';
    return;
  }
  state.searchAbort?.abort();
  const controller = new AbortController();
  state.searchAbort = controller;
  box.innerHTML = '<div class="search-loading">Suche in Apple Books und Open Library …</div>';
  try {
    const results = await searchBookCatalog(q, { signal: controller.signal });
    if (controller.signal.aborted || state.searchAbort !== controller) return;
    renderSearchResults(results);
  } catch (err) {
    if (controller.signal.aborted || state.searchAbort !== controller) return;
    box.innerHTML =
      '<p class="hint">Buchsuche vorübergehend nicht erreichbar. Bitte später erneut versuchen.</p><button class="small-button" type="button" data-add-mode="manual">Buch selbst anlegen</button>';
  }
}

function parseEditionYear(v) {
  const m = String(v || '').match(/\b(1[5-9]\d{2}|20\d{2}|21\d{2})\b/);
  return m ? Number(m[1]) : null;
}
function editionLanguage(ed) {
  const keys = (ed.languages || []).map((x) => String(x?.key || x || ''));
  return keys.some((x) => x.endsWith('/ger'))
    ? 'Deutsch'
    : keys.some((x) => x.endsWith('/eng'))
      ? 'Englisch'
      : '';
}
async function chooseCoverForSearchResult(i) {
  const box = $('#searchResults'),
    r = box._results?.[i];
  if (!r) return;
  if (r.source === 'Apple Books') {
    box._coverResultIndex = i;
    const sourceUrl = String(r.description_source_url || '');
    box.innerHTML = `<div class="cover-picker-head"><button class="text-button cover-back" data-action="back-to-search-results">‹ Treffer</button><div><p class="eyebrow">Buch auswählen</p><h3>${esc(r.title)}</h3><p class="muted">${esc(r.author)}</p></div></div>
      <div class="apple-add-preview"><div class="apple-add-preview-cover">${coverImg(r)}</div><div class="apple-add-preview-info"><p class="eyebrow">Apple Books</p><h3>${esc(r.title)}</h3><p class="muted">${esc(r.author)}${r.source_artist && r.source_artist !== r.author ? ' · weitere Mitwirkende im Katalog' : ''}</p><p class="muted small">${r.published_year || 'Erscheinungsjahr unbekannt'} · E-Book</p>${r.description ? `<details class="apple-add-description" open><summary>Kurzinhalt</summary><p>${esc(normalizeBookDescription(r.description))}</p></details>` : '<p class="muted small">Kein Kurzinhalt hinterlegt.</p>'}${sourceUrl.startsWith('https://') ? `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer" class="apple-add-link">Bei Apple Books ansehen ↗</a>` : ''}</div></div>
      <button type="button" class="primary-button apple-add-confirm" data-action="confirm-search-result">Dieses Buch zur Bibliothek hinzufügen</button>`;
    return;
  }
  box.innerHTML = '<div class="search-loading">Auflagen und Cover werden geladen …</div>';
  let variants = [];
  try {
    const workId = String(r.work_key || r._work_key || '')
      .replace(/^\/works\//, '')
      .replace(/^\//, '');
    if (workId) {
      const res = await fetch(
        `https://openlibrary.org/works/${encodeURIComponent(workId)}/editions.json?limit=40`,
        { signal: AbortSignal.timeout(6500) },
      );
      if (res.ok) {
        const data = await res.json(),
          seen = new Set();
        for (const ed of data.entries || []) {
          for (const coverId of (ed.covers || []).slice(0, 3)) {
            if (!coverId || seen.has(coverId)) continue;
            seen.add(coverId);
            variants.push({
              cover_url: `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`,
              isbn: (ed.isbn_13 || ed.isbn_10 || [])[0] || '',
              pages: ed.number_of_pages || null,
              published_year: parseEditionYear(ed.publish_date),
              language: editionLanguage(ed),
              publisher: (ed.publishers || [])[0] || '',
            });
            if (variants.length >= 12) break;
          }
          if (variants.length >= 12) break;
        }
      }
    }
  } catch (err) {
    console.debug('Ausgabenliste nicht erreichbar', err);
  }
  if (r.cover_url && !variants.some((v) => v.cover_url === r.cover_url))
    variants.unshift({
      cover_url: r.cover_url,
      isbn: r.isbn,
      pages: r.pages,
      published_year: r.published_year,
      language: r.language,
      publisher: '',
    });
  if (variants.length <= 1) {
    await finalizeSearchAdd(i, variants[0] || null);
    return;
  }
  box._coverVariants = variants;
  box._coverResultIndex = i;
  box.innerHTML = `<div class="cover-picker-head"><button class="text-button cover-back" data-action="back-to-search-results">‹ Treffer</button><div><p class="eyebrow">Auflage auswählen</p><h3>${esc(r.title)}</h3><p class="muted">${esc(r.author)}</p></div></div><p class="hint">Wähle das Cover, das deiner Ausgabe am besten entspricht.</p><div class="cover-choice-grid">${variants.map((v, n) => `<button class="cover-choice" data-cover-choice="${n}" aria-label="Cover ${n + 1} wählen">${coverImg({ ...v, title: r.title })}<span>${v.published_year || ''}${v.publisher ? ` · ${esc(v.publisher)}` : ''}</span></button>`).join('')}</div>`;
}

async function finalizeSearchAdd(resultIndex, variant = null) {
  const r = $('#searchResults')._results?.[resultIndex];
  if (!r) return;
  const clean = {
    title: r.title,
    author: r.author,
    published_year: variant?.published_year || r.published_year,
    isbn: variant?.isbn || r.isbn,
    pages: variant?.pages || r.pages,
    cover_url: variant?.cover_url || r.cover_url,
    language: variant?.language || r.language,
    genres: r.genres,
    description: r.description || '',
    description_source: r.description_source || '',
    description_source_url: r.description_source_url || '',
  };
  const b = normalizeBook({
    id: uuid(),
    ...clean,
    status: 'unread',
    format: 'ebook',
    created_at: new Date().toISOString(),
  });
  state.books.unshift(b);
  if (!(await persistBook(b))) return;
  closeOverlays();
  renderAll();
  toast('Zur Bibliothek hinzugefügt');
  void autoCompleteNewBook(b);
}
function normalizeSubjects(s) {
  const map = [
      ['fiction', 'Roman'],
      ['science fiction', 'Science-Fiction'],
      ['history', 'Geschichte'],
      ['biography', 'Biografie'],
      ['politic', 'Politik'],
      ['fantasy', 'Fantasy'],
      ['psycholog', 'Psychologie'],
      ['crime', 'Krimi'],
    ],
    out = [];
  for (const x of s.slice(0, 25)) {
    const l = String(x).toLowerCase();
    for (const [n, label] of map) if (l.includes(n) && !out.includes(label)) out.push(label);
  }
  return out.slice(0, 3);
}
async function lookupIsbn() {
  const isbn = $('#isbnInput').value.replace(/[^0-9Xx]/g, '');
  if (!isbn) return;
  switchAddMode('search');
  $('#bookSearchInput').value = isbn;
  await searchCatalog(isbn);
}
async function addFromSearch(i) {
  await chooseCoverForSearchResult(i);
}
async function addManual(f) {
  const x = new FormData(f),
    b = normalizeBook({
      id: uuid(),
      title: x.get('title').trim(),
      author: x.get('author').trim(),
      isbn: String(x.get('isbn') || '')
        .trim()
        .replace(/[^0-9Xx]/g, ''),
      pages: x.get('pages') ? Number(x.get('pages')) : null,
      published_year: x.get('published_year') ? Number(x.get('published_year')) : null,
      cover_url: x.get('cover_url').trim(),
      created_at: new Date().toISOString(),
    });
  state.books.unshift(b);
  if (!(await persistBook(b))) return;
  f.reset();
  closeOverlays();
  renderAll();
  toast('Zur Bibliothek hinzugefügt');
  void autoCompleteNewBook(b);
}
function groupedAuthors() {
  const g = new Map();
  for (const b of state.books) {
    const name = (b.author || '').trim();
    if (!name) continue;
    const k = name.toLocaleLowerCase('de-DE');
    if (!g.has(k)) g.set(k, { name, books: [] });
    g.get(k).books.push(b);
  }
  return [...g.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
function renderAuthors() {
  const groups = groupedAuthors();
  $('#authorsContent').innerHTML =
    `<div class="sheet-header"><div><p class="eyebrow">Deine Bibliothek</p><h2>Autorinnen & Autoren</h2><p class="author-profile-summary">${groups.length} Namen · ${state.books.length} Bücher</p></div><button class="icon-button" data-action="close-overlays" aria-label="Schließen">×</button></div><div class="authors-list">${
      groups
        .map(
          (g) =>
            `<button class="author-list-item" data-author-open="${encodeURIComponent(g.name)}"><span class="author-mini-covers">${g.books
              .slice(0, 2)
              .map((b) => coverImg(b))
              .join(
                '',
              )}</span><span><strong>${esc(g.name)}</strong><small>${g.books.length} ${g.books.length === 1 ? 'Buch' : 'Bücher'} · ${g.books.filter((b) => b.status === 'finished').length} gelesen</small></span><span class="chev">›</span></button>`,
        )
        .join('') || '<p class="muted">Noch keine Autoren vorhanden.</p>'
    }</div>`;
}
function renderAuthorProfile(name) {
  const items = state.books.filter(
    (b) => (b.author || '').trim().toLocaleLowerCase('de-DE') === name.toLocaleLowerCase('de-DE'),
  );
  const finished = items.filter((b) => b.status === 'finished').length;
  $('#authorsContent').innerHTML =
    `<div class="sheet-header"><div><button class="text-button author-back" data-action="back-to-authors">‹ Alle Autoren</button><p class="eyebrow">Autorenübersicht</p><h2>${esc(name)}</h2><p class="author-profile-summary">${items.length} ${items.length === 1 ? 'Buch' : 'Bücher'} · ${finished} gelesen</p></div><button class="icon-button" data-action="close-overlays" aria-label="Schließen">×</button></div><button class="small-button" data-author-filter="${encodeURIComponent(name)}">Nur diese Bücher anzeigen</button><div class="author-book-list">${items
      .sort((a, b) =>
        String(b.finished_at || b.created_at).localeCompare(String(a.finished_at || a.created_at)),
      )
      .map(
        (b) =>
          `<button class="author-book-item" data-book-id="${esc(b.id)}">${coverImg(b)}<span class="author-book-info"><strong>${esc(b.title)}</strong><small>${esc(STATUS_LABELS[b.status] || b.status)}${b.finished_at ? ' · ' + fmtDate(b.finished_at) : ''}${b.pages ? ' · ' + b.pages + ' Seiten' : ''}</small></span><span class="chev">›</span></button>`,
      )
      .join('')}</div>`;
}
function renderOverlayFilters() {
  $('#overlayStatusFilters').innerHTML = Object.entries(STATUS_LABELS)
    .map(
      ([k, v]) =>
        `<button class="chip ${state.activeFilter === k ? 'active' : ''}" data-overlay-status="${k}">${v}</button>`,
    )
    .join('');
  $('#formatFilters').innerHTML = [['all', 'Alle'], ...Object.entries(FORMAT_LABELS)]
    .map(
      ([k, v]) =>
        `<button class="chip ${state.activeFormat === k ? 'active' : ''}" data-overlay-format="${k}">${v}</button>`,
    )
    .join('');
  const authors = [...new Set(state.books.map((b) => (b.author || '').trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'de'),
  );
  $('#authorSelect').innerHTML =
    '<option value="all">Alle Autoren</option>' +
    authors
      .map(
        (a) =>
          `<option value="${esc(a)}" ${state.activeAuthor === a ? 'selected' : ''}>${esc(a)} (${state.books.filter((b) => b.author === a).length})</option>`,
      )
      .join('');
  $('#globalSearchInput').value = state.searchQuery;
  $('#sortSelect').value = state.sort;
}
function updateSyncCard() {
  const e = $('#syncStatusCard');
  if (!e) return;
  if (state.supabase && state.user) {
    e.innerHTML = `<h3>Synchronisation</h3><div class="sync-pill"><span class="sync-dot online"></span> Angemeldet · ${esc(syncError || (state.syncMode === 'supabase' ? 'Abgleich erfolgreich' : 'Lade Bibliothek …'))}</div><p class="muted small" style="margin-top:9px">${esc(state.user.email || '')}</p>`;
    $('#signOutButton')?.classList.remove('hidden');
  } else if (CONFIG.supabaseUrl && CONFIG.supabasePublishableKey) {
    e.innerHTML =
      '<h3>Synchronisation</h3><div class="sync-pill"><span class="sync-dot"></span> Supabase bereit · nicht angemeldet</div>';
    $('#signOutButton')?.classList.add('hidden');
  } else {
    e.innerHTML =
      '<h3>Synchronisation</h3><div class="sync-pill"><span class="sync-dot"></span> Lokaler Demo-Modus</div><p class="muted small" style="margin-top:9px">Alle Änderungen bleiben auf diesem Gerät gespeichert, bis Supabase verbunden wird.</p>';
    $('#signOutButton')?.classList.add('hidden');
  }
  if (readCache(RECOVERY_KEY))
    e.insertAdjacentHTML(
      'beforeend',
      '<div class="recovery-notice" style="margin-top:12px"><p class="muted small">Lokale Rettungskopie vorhanden. Nicht automatisch mit Supabase zusammengeführt.</p><button class="small-button" type="button" data-action="export-recovery">Rettungskopie herunterladen</button></div>',
    );
  if (storageError || (!state.user && syncError))
    e.insertAdjacentHTML('beforeend', '<p role="alert">' + esc(storageError || syncError) + '</p>');
  for (const d of pending)
    e.insertAdjacentHTML(
      'beforeend',
      `<p>Lokaler Entwurf · ${esc(d.next.title)}</p><button class="small-button" data-retry="${d.key}">Abgleichen</button> <button class="text-button" data-download="${d.key}">Sichern</button> <button class="text-button" data-discard="${d.key}">Verwerfen</button>`,
    );
  e.insertAdjacentHTML(
    'afterbegin',
    '<svg class="journal-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9H6M9 13l2 2 4-4"/></svg>',
  );
  $('#authSettingsCard').hidden = !cloud;
  $('#authControls')?.classList.toggle('hidden', !!state.user);
  $('#passwordChangeSection')?.classList.toggle('hidden', !state.user);
}
function exportJson() {
  const blob = new Blob([JSON.stringify(state.books, null, 2)], { type: 'application/json' }),
    a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `meine-bibliothek-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importJson(file) {
  try {
    if (CONFIG.supabaseUrl && !state.user) throw Error('Bitte erst anmelden, bevor du Bücher importierst.');
    if (state.user && state.syncMode !== 'supabase')
      throw Error('Serverdaten noch nicht geladen. Import abgebrochen.');
    const rows = JSON.parse(await file.text());
    if (!Array.isArray(rows)) throw Error('Die Datei enthält keine Bücherliste.');
    const good = rows.map((r) => {
      validateBook(r);
      const clean = Object.fromEntries(
        IMPORT_FIELDS.filter((k) => Object.hasOwn(r, k)).map((k) => [k, r[k]]),
      );
      clean.id = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(clean.id || '') ? clean.id : uuid();
      return normalizeBook(clean);
    });
    if (state.user && !(await pullFromSupabase()))
      throw Error('Aktueller Serverbestand konnte nicht geladen werden.');
    const fresh = [];
    let duplicates = 0;
    for (const b of good) {
      if ([...state.books, ...fresh].some((old) => duplicateBook(old, b) || old.id === b.id)) {
        duplicates++;
        continue;
      }
      fresh.push(b);
    }
    if (!fresh.length) {
      toast(`${duplicates} bereits vorhanden · nichts überschrieben`);
      return true;
    }
    if (state.user && state.supabase) {
      const { error } = await state.supabase.from(CONFIG.tableName || 'books').upsert(
        fresh.map((b) => ({ ...b, user_id: state.user.id })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw Error('Bücher konnten nicht online importiert werden. Keine lokale Erfolgsmeldung.');
      if (!(await pullFromSupabase()))
        throw Error('Import erfolgte, Serverabgleich schlug fehl. Bitte neu laden.');
    } else {
      state.books = [...fresh, ...state.books];
      if (!saveLocal()) {
        state.books.splice(0, fresh.length);
        return false;
      }
      for (const b of fresh) confirmedBooks.set(b.id, structuredClone(b));
      renderAll();
    }
    toast(`${fresh.length} Bücher übernommen${duplicates ? ` · ${duplicates} schon vorhanden` : ''}`);
    return true;
  } catch (e) {
    console.warn('Bücherimport fehlgeschlagen', e);
    toast(e.message || 'Importdatei nicht lesbar');
    return false;
  }
}
function bindEvents() {
  $('#currentReadingCards').addEventListener(
    'load',
    ({ target }) => {
      if (target.matches('.current-cover img')) void fitCurrentCover(target);
    },
    true,
  );
  const toggle = $('#showProgress');
  toggle.checked = showProgress;
  toggle.addEventListener('change', () => {
    showProgress = toggle.checked;
    try {
      localStorage.setItem(progressKey, String(showProgress));
    } catch {
      toast('Ansicht nur für diese Sitzung geändert');
    }
    renderLibrary();
    if ($('#detailSheet.open .journal-body')) renderDetail();
  });
  const more = $('#moreStatuses');
  for (const button of $$('#moreStatuses ~ [data-filter]')) {
    more.add(new Option(button.textContent, button.dataset.filter));
  }
  more.addEventListener('change', () => {
    state.activeFilter = more.value;
    renderLibrary();
  });
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-layout]');
    if (button) chooseLayout(button.dataset.layout);
  });

  document.addEventListener(
    'error',
    (e) => {
      const image = e.target;
      if (image instanceof HTMLImageElement && image.dataset.fallback) {
        const url = image.dataset.fallback;
        delete image.dataset.fallback;
        image.classList.remove('transparent-sides');
        image.src = url;
      }
    },
    true,
  );
  const {
    signInBookfolioWithPassword,
    setBookfolioPassword,
    sendMagicLink,
    verifyEmailCode,
    getAuthEmail,
    verifyCopiedMagicLink,
  } = accountForms({ state, CONFIG, $, activate, toast });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'readingStatus') void setStatus(e.target.value);
  });
  $('#syncStatusCard').addEventListener('click', async (e) => {
    const { retry, discard, download } = e.target.dataset;
    const d = pending.find((d) => d.key === (retry || discard || download));
    if (!d) return;
    if (retry) await retryDraft(retry);
    if (download) saveDownload('buchentwurf.json', JSON.stringify([d.next]), 'application/json');
    if (discard && confirm('Entwurf wirklich verwerfen?')) await discardDraft(d);
  });
  document.addEventListener('click', async (e) => {
    if (e.target.closest('[data-quick-control]')) return;
    const coverChoice = e.target.closest('[data-cover-choice]');
    if (coverChoice) {
      const box = $('#searchResults'),
        variant = box._coverVariants?.[Number(coverChoice.dataset.coverChoice)],
        resultIndex = box._coverResultIndex;
      if (variant && Number.isInteger(resultIndex)) await finalizeSearchAdd(resultIndex, variant);
      return;
    }
    const authorChoice = e.target.closest('[data-author-open]');
    if (authorChoice) {
      const name = decodeURIComponent(authorChoice.dataset.authorOpen || '');
      renderAuthorProfile(name);
      openSheet('#authorsSheet');
      return;
    }
    const authorFilter = e.target.closest('[data-author-filter]');
    if (authorFilter) {
      state.activeAuthor = decodeURIComponent(authorFilter.dataset.authorFilter || '');
      closeOverlays();
      showView('library');
      renderLibrary();
      return;
    }
    const card = e.target.closest('[data-book-id]');
    if (card) {
      openBook(card.dataset.bookId);
      return;
    }
    const result = e.target.closest('[data-result-index]');
    if (result) {
      await addFromSearch(Number(result.dataset.resultIndex));
      return;
    }
    const filter = e.target.closest('[data-filter]');
    if (filter) {
      state.activeFilter = filter.dataset.filter;
      renderLibrary();
      return;
    }
    const ovs = e.target.closest('[data-overlay-status]');
    if (ovs) {
      state.activeFilter = ovs.dataset.overlayStatus;
      renderOverlayFilters();
      return;
    }
    const ovf = e.target.closest('[data-overlay-format]');
    if (ovf) {
      state.activeFormat = ovf.dataset.overlayFormat;
      renderOverlayFilters();
      return;
    }
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      showView(nav.dataset.nav);
      return;
    }
    const seg = e.target.closest('[data-add-mode]');
    if (seg) {
      switchAddMode(seg.dataset.addMode);
      return;
    }
    const a = e.target.closest('[data-action]')?.dataset.action;
    if (!a) return;
    if (a === 'open-sort') {
      renderOverlayFilters();
      openSheet('#searchSheet');
      $('#sortSelect').focus();
    } else if (a === 'edit-notes') {
      editBookInline();
      $('#editBookForm [name=notes]').focus();
    } else if (a === 'open-add') {
      if (!requireAccount()) {
        $('#authSettingsCard').open = true;
        openSheet('#settingsSheet');
        return;
      }
      openSheet('#addSheet');
      setTimeout(() => $('#bookSearchInput').focus(), 300);
    } else if (a === 'open-stats') showView('stats');
    else if (a === 'open-global-search') {
      renderOverlayFilters();
      openSheet('#searchSheet');
      setTimeout(() => $('#globalSearchInput').focus(), 300);
    } else if (a === 'open-settings') {
      updateSyncCard();
      $('#authSettingsCard').open = cloud && !state.user;
      openSheet('#settingsSheet');
    } else if (a === 'open-authors') {
      renderAuthors();
      openSheet('#authorsSheet');
    } else if (a === 'back-to-authors') {
      renderAuthors();
    } else if (a === 'clear-author') {
      state.activeAuthor = 'all';
      renderLibrary();
    } else if (a === 'close-overlays' || a === 'close-detail') closeOverlays();
    else if (a === 'back-to-search-results') {
      renderSearchResults($('#searchResults')._results || []);
    } else if (a === 'confirm-search-result') {
      const i = $('#searchResults')._coverResultIndex;
      if (Number.isInteger(i)) await finalizeSearchAdd(i);
    } else if (a === 'lookup-isbn') await lookupIsbn();
    else if (a === 'apply-search') {
      state.searchQuery = $('#globalSearchInput').value;
      state.sort = $('#sortSelect').value;
      state.activeAuthor = $('#authorSelect').value;
      closeOverlays();
      showView('library');
      renderLibrary();
    } else if (a === 'stats-prev-year') {
      state.statsYear--;
      renderStats();
    } else if (a === 'stats-next-year') {
      state.statsYear++;
      renderStats();
    } else if (a === 'edit-book') editBookInline();
    else if (a === 'detail-back') renderDetail();
    else if (a === 'mark-finished') await setStatus('finished');
    else if (a === 'delete-book') {
      if (confirm('Dieses Buch wirklich löschen?')) await removeBook(state.activeBookId);
    } else if (a === 'export-json') exportJson();
    else if (a === 'export-recovery') exportLocalRecovery();
    else if (a === 'sign-out') {
      await signOut();
    } else if (a === 'book-menu-toggle') $('#bookMenu')?.classList.toggle('hidden');
    else if (a === 'expand-summary') {
      const text = $('#bookSummaryText'),
        btn = e.target.closest('[data-action]');
      if (text) {
        const collapsed = text.classList.toggle('is-collapsed');
        btn.textContent = collapsed ? 'Mehr anzeigen' : 'Weniger anzeigen';
        btn.setAttribute('aria-expanded', String(!collapsed));
        const source = $('#bookSummarySource');
        if (source) source.classList.toggle('hidden', collapsed);
      }
    }
  });
  document.addEventListener('input', ({ target }) => {
    if (target.matches('[data-quick-control] input') && target.value !== '') previewPage(target);
  });
  document.addEventListener('change', async ({ target }) => {
    if (!target.matches('[data-quick-control] input')) return;
    const box = target.closest('[data-quick-control]');
    const book = state.books.find((b) => b.id === box.dataset.quickControl);
    if (!book || !showProgress || book.status !== 'reading') return;
    if (target.value === '') target.value = book.current_page || 0;
    const page = previewPage(target);
    target.value = page;
    if (page === book.current_page) return;
    book.current_page = page;
    const controls = box.querySelectorAll('input');
    if (cloud) controls.forEach((control) => (control.disabled = true));
    const saved = await persistBook(book);
    controls.forEach((control) => (control.disabled = false));
    if (saved) {
      renderLibrary();
    } else if (box.isConnected) {
      const range = box.querySelector('input[type=range]');
      range.value = book.current_page || 0;
      previewPage(range);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-quick-page]')) {
      e.preventDefault();
      e.target.blur();
    }
  });
  let t;
  $('#bookSearchInput').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => searchCatalog(e.target.value), 260);
  });
  $('#clearBookSearch').addEventListener('click', () => {
    clearTimeout(t);
    state.searchAbort?.abort();
    $('#bookSearchInput').value = '';
    $('#searchResults').innerHTML = '';
    $('#bookSearchInput').focus();
  });
  $('#manualAddForm').addEventListener('submit', (e) => {
    e.preventDefault();
    addManual(e.currentTarget);
  });
  $('#passwordLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#passwordLoginEmail').value.trim(),
      pass = $('#passwordLoginPassword').value;
    signInBookfolioWithPassword(email, pass);
  });
  $('#passwordChangeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    setBookfolioPassword($('#passwordNew').value, $('#passwordConfirm').value);
  });
  $('#authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const m = $('#authEmail').value.trim();
    if (m) sendMagicLink(m);
  });
  $('#authOtpForm').addEventListener('submit', (e) => {
    e.preventDefault();
    verifyEmailCode(getAuthEmail(), $('#authOtpCode').value.trim());
  });
  $('#authLinkForm').addEventListener('submit', (e) => {
    e.preventDefault();
    verifyCopiedMagicLink($('#authLinkInput').value.trim());
  });
  $('#backupProxyFile').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) importCompleteBackup(f);
    e.target.value = '';
  });
  $('#importFile').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) importJson(f);
    e.target.value = '';
  });
}

async function persistMetadataPatch(book, patch) {
  return trackedWrite(() => persistMetadataPatchCore(book, patch));
}
async function persistMetadataPatchCore(book, patch) {
  if (!Object.keys(patch).length) return false;
  if (!state.books.includes(book) || !requireAccount()) throw Error('Buch nicht mehr aktuell');
  Object.assign(book, patch);
  if (!(await persistBookCore(book))) throw Error('Änderung nicht bestätigt');
  renderLibrary();
  if (state.activeBookId === book.id && $('#detailSheet').classList.contains('open')) renderDetail();
  return true;
}
async function autoCompleteNewBook(book) {
  if (!navigator.onLine || !state.books.includes(book)) return;
  try {
    const proposal = await lookupBookMetadata(book);
    if (!proposal || !state.books.includes(book)) return;
    const patch = makeMetadataPatch(book, proposal);
    // A title search cannot identify the user's exact edition; do not guess a new ISBN.
    if (!book.isbn) delete patch.isbn;
    await persistMetadataPatch(book, patch);
  } catch (err) {
    console.debug('Metadaten später ergänzen', err);
  }
}
function metadataStatus(message) {
  const el = $('#metadataBatchStatus');
  if (el) el.textContent = message;
}
function manualMetadataSearchHTML() {
  const results = state.metadataManualResults || [];
  let listing = '';
  if (state.metadataManualBusy)
    listing = '<p class="hint" role="status">Suche in Apple Books und Open Library …</p>';
  else if (state.metadataManualError)
    listing = `<p class="metadata-manual-warning" role="status">${esc(state.metadataManualError)}</p>`;
  else if (state.metadataManualSearched && !results.length)
    listing =
      '<p class="hint">Kein Treffer. Probiere einen anderen Namen, den vollständigen Titel oder eine ISBN.</p>';
  else if (results.length) {
    listing =
      `<p class="muted small metadata-result-count">${results.length} Treffer – tippe auf das passende Buch:</p>` +
      `<div class="metadata-search-results">${results
        .map(
          (
            c,
            i,
          ) => `<button class="metadata-search-result" data-meta-action="choose-candidate" data-candidate-index="${i}" type="button">
      <span class="metadata-result-cover">${coverImg(c)}</span>
      <span class="metadata-result-text"><strong>${esc(c.title)}</strong><span>${esc(c.author || 'Autor unbekannt')}</span><small>${esc([c.published_year || '', c.source].filter(Boolean).join(' · '))}</small></span>
      <span class="metadata-result-arrow" aria-hidden="true">›</span></button>`,
        )
        .join('')}</div>`;
  }
  return `<section class="metadata-manual-section"><h3>Selbst nach einem Buch suchen</h3>
    <p class="muted small">Titel, Autor oder ISBN – auch ein Teil des Namens reicht, z. B. „Wengro“.</p>
    <form id="metadataManualForm" class="metadata-search-form" role="search">
      <label class="sr-only" for="metadataManualInput">Buchtitel, Autor oder ISBN</label>
      <input id="metadataManualInput" type="search" autocomplete="off" placeholder="z. B. Wengro, Anfänge …" value="${esc(state.metadataManualQuery)}" ${state.metadataManualBusy ? 'disabled' : ''}>
      <button class="small-button" type="submit" ${state.metadataManualBusy ? 'disabled' : ''}>Suchen</button>
    </form>${listing}</section>`;
}
function metadataPatchForCurrent(book, result) {
  const selected = state.metadataCoverChoice;
  const patch = makeMetadataPatch(book, result, {
    selectedCover: selected,
    replaceCover: !!selected && selected !== book.cover_url,
  });
  if (state.metadataSelectedManually && state.metadataReplaceIdentity) {
    const newTitle = String(result.matched_title || '').trim();
    const newAuthor = String(result.matched_author || '').trim();
    if (newTitle && newTitle !== book.title) patch.title = newTitle;
    if (newAuthor && newAuthor !== book.author) patch.author = newAuthor;
  }
  return patch;
}
function diagnosticDetails(diag) {
  if (!diag) return '';
  const rows = (diag.requests || [])
    .map((row) => {
      const stats =
        row.hits !== null
          ? ` · ${row.hits} Treffer${row.described !== null ? ` · ${row.described} mit Kurzinhalt` : ''}`
          : '';
      return `<li>${esc(row.provider)} · ${esc(row.kind)} · ${esc(row.status)}${esc(stats)}</li>`;
    })
    .join('');
  const match = diag.matches
    ? `<p>Als passend eingestuft: Apple Books ${Number(diag.matches.apple) || 0}, Open Library ${Number(diag.matches.openLibrary) || 0}, Google Books ${Number(diag.matches.google) || 0}. ${Number(diag.matches.googleWithDescription) || 0} passende Google-Books-Treffer mit Kurzinhalt.</p>`
    : '';
  return `<details class="metadata-lookup-warnings metadata-debug"><summary>Technische Diagnose der Buchsuche</summary><p class="muted small">Nur Abrufe dieses Suchvorgangs; keine Anmeldung oder privaten Lesedaten.</p>${match}<ul>${rows || '<li>Keine API-Anfragen protokolliert.</li>'}</ul></details>`;
}
function previewMetadata() {
  const book = state.books.find((b) => b.id === state.metadataBookId),
    result = state.metadataResult,
    box = $('#metadataContent');
  if (!book || !box) return;
  const header = `<div class="sheet-header"><div><p class="eyebrow">Buchdaten vervollständigen</p><h2>${esc(book.title)}</h2><p class="muted">${esc(book.author || '')}</p></div><button class="icon-button" data-action="close-overlays" aria-label="Schließen">×</button></div>`;
  const search = manualMetadataSearchHTML();
  if (!result) {
    box.innerHTML =
      header +
      `<p class="hint" role="status">${state.metadataBusy ? 'Wir suchen passende Cover und Kurzbeschreibungen …' : state.metadataLastError ? esc(state.metadataLastError) : 'Kein eindeutig passender Katalogeintrag. Du kannst selbst suchen oder Angaben manuell bearbeiten.'}</p>` +
      search +
      (state.metadataErrorDiagnostics ? diagnosticDetails(state.metadataErrorDiagnostics) : '') +
      (!state.metadataBusy
        ? '<button class="small-button metadata-edit-fallback" data-meta-action="edit">Angaben selbst eingeben</button>'
        : '');
    return;
  }
  const selected = state.metadataCoverChoice;
  const choices = result.variants || [];
  const patch = metadataPatchForCurrent(book, result);
  const entries = [
    ['title', 'Titel'],
    ['author', 'Autoren'],
    ['cover_url', 'Cover'],
    ['description', 'Kurzinhalt'],
    ['isbn', 'ISBN'],
    ['pages', 'Seitenzahl'],
    ['published_year', 'Erscheinungsjahr'],
    ['language', 'Sprache'],
  ];
  const labels = entries
    .filter(([key]) => patch[key] !== undefined)
    .map(
      ([key, label]) =>
        `<li><strong>${label}</strong><span>${key === 'description' ? 'Kurze Inhaltsangabe' : key === 'cover_url' ? 'Ausgewähltes Cover' : esc(String(patch[key]))}</span></li>`,
    )
    .join('');
  const identity = state.metadataSelectedManually
    ? `<label class="metadata-author-override"><input type="checkbox" id="metadataReplaceIdentity" ${state.metadataReplaceIdentity ? 'checked' : ''}><span>Auch Titel und Autoren aus dem ausgewählten Treffer übernehmen <small>(nur auf Wunsch; wichtig bei mehreren Autoren)</small></span></label>`
    : '';
  const descMissing = !book.description && !result.description;
  const descHint = descMissing
    ? result.description_status === 'request_failed'
      ? 'Eine Buchdatenquelle war nicht erreichbar oder hat die Anfrage begrenzt. Bitte später erneut versuchen.'
      : 'In den abgefragten Katalogausgaben war kein Kurzinhalt hinterlegt. Du kannst selbst einen anderen Treffer auswählen.'
    : result.description_language === 'Englisch' && /^(de|ger|deutsch)/i.test(book.language || '')
      ? 'Für diese Ausgabe war nur eine englische Inhaltsangabe verfügbar.'
      : '';
  const diagBlock = diagnosticDetails(result.lookup_diagnostics);
  const sourceWarnings = (result.lookup_warnings || []).length
    ? `<details class="metadata-lookup-warnings"><summary>Hinweise zu den Buchdatenquellen</summary><p>${(result.lookup_warnings || []).map(esc).join(' · ')}</p></details>`
    : '';
  box.innerHTML =
    header +
    search +
    `<div class="metadata-proposal"><p class="hint">${state.metadataSelectedManually ? 'Du hast gewählt' : 'Automatisch gefunden'}: <strong>${esc(result.matched_title || '')}</strong> · ${esc(result.matched_author || '')}. Deine Lesedaten, Bewertungen, Notizen und Zitate bleiben unverändert.</p>
    ${identity}
    ${
      choices.length
        ? `<h3 class="metadata-label">Cover auswählen <span>(optional)</span></h3><div class="metadata-cover-grid"><button class="metadata-cover-choice ${!selected ? 'selected' : ''}" data-meta-action="keep-cover"><span class="metadata-cover-old">${book.cover_url ? coverImg(book) : '—'}</span><small>${book.cover_url ? 'Bisheriges Cover' : 'Kein Cover ändern'}</small></button>${choices
            .slice(0, 6)
            .map(
              (c, i) =>
                `<button class="metadata-cover-choice ${selected === c.url ? 'selected' : ''}" data-meta-action="select-cover" data-cover-index="${i}">${coverImg({ cover_url: c.url, title: book.title })}<small>${esc(c.label || 'Ausgabe')}</small></button>`,
            )
            .join('')}</div>`
        : ''
    }
    <h3 class="metadata-label">Kurzinhalt</h3><div class="metadata-description">${esc(normalizeBookDescription(book.description || result.description || 'Kein Kurzinhalt verfügbar.'))}</div>${descHint ? `<p class="muted small" role="status">${esc(descHint)}</p><button type="button" class="small-button metadata-edit-fallback" data-meta-action="edit">Kurzinhalt selbst ergänzen</button>` : ''}${result.description_source ? `<p class="muted small">Quelle: ${esc(result.description_source)}${book.description ? ' (eigene vorhandene Beschreibung bleibt)' : ''}</p>` : ''}${sourceWarnings}${diagBlock}
    <h3 class="metadata-label">Was wird ergänzt?</h3>${labels ? `<ul class="metadata-field-list">${labels}</ul>` : '<p class="hint">Keine fehlenden Angaben gefunden. Wähle oben ein anderes Cover oder optiere für Titel und Autoren.</p>'}
    <button class="primary-button metadata-submit" data-meta-action="apply" ${!labels ? 'disabled' : ''}>${labels ? 'Ausgewählte Buchdaten übernehmen' : 'Nichts zu ergänzen'}</button></div>`;
}
async function runManualMetadataSearch() {
  const query = String($('#metadataManualInput')?.value || '').trim();
  if (query.length < 2) {
    toast('Bitte mindestens zwei Zeichen eingeben');
    return;
  }
  const bookId = state.metadataBookId,
    seq = ++state.metadataManualSeq;
  state.metadataManualQuery = query;
  state.metadataManualResults = [];
  state.metadataManualBusy = true;
  state.metadataManualError = '';
  state.metadataManualSearched = true;
  previewMetadata();
  try {
    const rows = await searchBookCatalog(query);
    if (bookId !== state.metadataBookId || seq !== state.metadataManualSeq) return;
    state.metadataManualResults = rows;
  } catch (err) {
    if (bookId === state.metadataBookId && seq === state.metadataManualSeq) {
      state.metadataManualError = err.message || 'Suche derzeit nicht möglich';
    }
  } finally {
    if (bookId === state.metadataBookId && seq === state.metadataManualSeq) {
      state.metadataManualBusy = false;
      previewMetadata();
    }
  }
}
async function selectManualMetadataResult(i) {
  const candidate = state.metadataManualResults[i],
    bookId = state.metadataBookId,
    seq = ++state.metadataManualSeq;
  if (!candidate) return;
  state.metadataBusy = true;
  previewMetadata();
  try {
    const detail = await lookupSelectedCatalogBook(candidate);
    if (bookId !== state.metadataBookId || seq !== state.metadataManualSeq) return;
    state.metadataResult = detail;
    state.metadataSelectedManually = true;
    state.metadataReplaceIdentity = false;
    state.metadataCoverChoice = null;
    state.metadataManualResults = [];
    state.metadataManualSearched = false;
  } catch (err) {
    console.warn(err);
    toast('Buchdaten konnten nicht geladen werden');
  } finally {
    if (bookId === state.metadataBookId && seq === state.metadataManualSeq) {
      state.metadataBusy = false;
      previewMetadata();
    }
  }
}
async function openMetadataReview(id) {
  const book = state.books.find((b) => b.id === id);
  if (!book) return;
  state.metadataBookId = id;
  state.metadataResult = null;
  state.metadataCoverChoice = null;
  state.metadataBusy = true;
  state.metadataLastError = '';
  state.metadataErrorDiagnostics = null;
  state.metadataManualResults = [];
  state.metadataManualQuery = '';
  state.metadataManualBusy = false;
  state.metadataManualSearched = false;
  state.metadataManualError = '';
  state.metadataSelectedManually = false;
  state.metadataReplaceIdentity = false;
  ++state.metadataManualSeq;
  openSheet('#metadataSheet');
  previewMetadata();
  try {
    const result = await lookupBookMetadata(book, { withVariants: true });
    if (state.metadataBookId !== id) return;
    state.metadataResult = result;
  } catch (err) {
    console.warn(err);
    state.metadataLastError = err.message || 'Buchdaten konnten nicht abgerufen werden';
    state.metadataErrorDiagnostics = err.diagnostics || null;
    toast('Suche derzeit nicht möglich');
  } finally {
    if (state.metadataBookId === id) {
      state.metadataBusy = false;
      previewMetadata();
    }
  }
}
async function applyMetadataReview() {
  const book = state.books.find((b) => b.id === state.metadataBookId),
    proposal = state.metadataResult;
  if (!book || !proposal || state.metadataBusy) return;
  const selected = state.metadataCoverChoice;
  const patch = metadataPatchForCurrent(book, proposal);
  if (!Object.keys(patch).length) {
    toast('Nichts zu ergänzen');
    return;
  }
  state.metadataBusy = true;
  try {
    await persistMetadataPatch(book, patch);
    state.metadataResult = null;
    state.metadataCoverChoice = null;
    closeOverlays();
    openBook(book.id);
    toast('Buchdaten ergänzt');
  } catch (err) {
    console.warn(err);
    toast('Speichern fehlgeschlagen – bitte erneut versuchen');
  } finally {
    state.metadataBusy = false;
  }
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function bulkMetadata() {
  if (state.metadataBatchBusy) return;
  const items = state.books.filter((b) => missingFields(b).length > 0);
  const start = items.length ? state.metadataBatchCursor % items.length : 0;
  const batch =
    items.length <= 12
      ? items
      : [...items.slice(start, start + 12), ...items.slice(0, Math.max(0, 12 - (items.length - start)))];
  if (!batch.length) {
    metadataStatus('Alle vorhandenen Buchdaten sind vollständig.');
    return;
  }
  if (
    !confirm(
      `${batch.length} Bücher auf fehlende Cover, Buchangaben und Kurzbeschreibungen prüfen? Vorhandene Felder, Bewertungen, Lesedaten und Zitate bleiben unverändert.${items.length > 12 ? ' Weitere Bücher können danach geprüft werden.' : ''}`,
    )
  )
    return;
  state.metadataBatchBusy = true;
  let updated = 0,
    unmatched = 0,
    failed = 0,
    partial = 0;
  const btn = $('[data-meta-action="bulk"]');
  if (btn) btn.disabled = true;
  for (let i = 0; i < batch.length; i++) {
    const book = batch[i];
    metadataStatus(`Prüfe ${i + 1} von ${batch.length}: ${book.title} …`);
    try {
      const result = await lookupBookMetadata(book);
      if (!result) {
        unmatched++;
        continue;
      }
      if (result.description_status === 'request_failed') partial++;
      const patch = makeMetadataPatch(book, result);
      if (!book.isbn) delete patch.isbn;
      if (Object.keys(patch).length) {
        await persistMetadataPatch(book, patch);
        updated++;
      } else unmatched++;
    } catch (err) {
      console.warn('Metadaten', book.title, err);
      failed++;
    }
    // Sequential, gentle bulk traffic: Open Library is already throttled
    // to >=1200 ms between requests and Google Books to >=300 ms.
    await sleep(1200);
  }
  state.metadataBatchBusy = false;
  state.metadataBatchCursor = items.length > 12 ? (start + batch.length) % items.length : 0;
  if (btn) btn.disabled = false;
  metadataStatus(
    `${updated} Bücher ergänzt · ${unmatched} ohne neue Daten${partial ? ` · ${partial} mit unvollständigen Katalogantworten` : ''}${failed ? ` · ${failed} Abruffehler` : ''}. ${items.length > batch.length ? 'Weitere Bücher beim nächsten Durchlauf möglich.' : ''}`,
  );
  toast(`${updated} Bücher ergänzt`);
}
function bindMetadataEvents() {
  document.addEventListener(
    'submit',
    (e) => {
      if (e.target.id === 'metadataManualForm') {
        e.preventDefault();
        void runManualMetadataSearch();
      }
    },
    true,
  );
  document.addEventListener(
    'change',
    (e) => {
      if (e.target.id === 'metadataReplaceIdentity') {
        state.metadataReplaceIdentity = e.target.checked;
        previewMetadata();
      }
    },
    true,
  );
  document.addEventListener(
    'click',
    async (e) => {
      const btn = e.target.closest('[data-meta-action]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const action = btn.dataset.metaAction;
      if (action === 'open') await openMetadataReview(state.activeBookId);
      else if (action === 'keep-cover') {
        state.metadataCoverChoice = null;
        previewMetadata();
      } else if (action === 'select-cover') {
        const c = state.metadataResult?.variants?.[Number(btn.dataset.coverIndex)];
        if (c) {
          state.metadataCoverChoice = c.url;
          previewMetadata();
        }
      } else if (action === 'apply') await applyMetadataReview();
      else if (action === 'bulk') await bulkMetadata();
      else if (action === 'edit') {
        closeOverlays();
        openBook(state.metadataBookId);
        editBookInline();
      } else if (action === 'choose-candidate')
        await selectManualMetadataResult(Number(btn.dataset.candidateIndex));
    },
    true,
  );
}
async function boot() {
  if (!CONFIG.previewMode && 'serviceWorker' in navigator && location.protocol.startsWith('http'))
    navigator.serviceWorker.register('./sw.js').catch(() => toast('Offline-Start nicht verfügbar'));
  const buildTag = $('#runtimeBuild');
  if (buildTag) buildTag.textContent = 'Programmcode ' + APP_BUILD + ' aktiv';
  loadLocal();
  for (const b of state.books) confirmedBooks.set(b.id, structuredClone(b));
  try {
    const email = localStorage.getItem('bookfolio-login-email');
    if (email && $('#authEmail')) $('#authEmail').value = email;
    if (email && $('#passwordLoginEmail')) $('#passwordLoginEmail').value = email;
  } catch {}
  initDialogs(closeOverlays);
  bindEvents();
  bindQuoteEvents();
  bindMetadataEvents();
  renderAll();
  await initSupabase();
  enableForegroundSync();
}

// Bookfolio V0.7 — private quotes and per-book imports, optional Supabase sync.

const QUOTE_KEY = 'meine-bibliothek-zitate-v06';
let quoteImportDraft = null;
let quoteImportTarget = null;
function qsFor(bookId) {
  return state.quotes.filter((q) => q.book_id === bookId);
}
async function saveQuotes(quotes) {
  return trackedWrite(() => saveQuotesCore(quotes));
}
async function saveQuotesCore(quotes) {
  if (!requireAccount()) return false;
  if (state.supabase && state.user) {
    if (state.syncMode !== 'supabase') {
      toast('Serverdaten noch nicht geladen · Zitate nicht gespeichert');
      return false;
    }
    const payload = quotes.map((q) => ({ ...q, user_id: state.user.id }));
    const { error } = await state.supabase.from('book_quotes').insert(payload);
    if (error) {
      console.warn(error);
      toast('Zitate konnten online nicht gespeichert werden');
      return false;
    }
  }
  state.quotes.push(...quotes);
  if (!saveLocal() && !cloud) {
    state.quotes.splice(-quotes.length);
    return false;
  }
  return true;
}
async function removeQuote(id) {
  return trackedWrite(() => removeQuoteCore(id));
}
async function removeQuoteCore(id) {
  const q = state.quotes.find((q) => q.id === id);
  if (!q) return;
  if (state.supabase && state.user && state.syncMode !== 'supabase') {
    toast('Serverdaten noch nicht geladen · Löschen gesperrt');
    return false;
  }
  if (state.supabase && state.user) {
    const { error } = await state.supabase.from('book_quotes').delete().eq('id', id).select('id').single();
    if (error) {
      console.warn(error);
      toast('Löschen online nicht möglich');
      return;
    }
  }
  const prev = state.quotes;
  state.quotes = prev.filter((q) => q.id !== id);
  if (!saveLocal() && !cloud) {
    state.quotes = prev;
    return;
  }
  renderQuotesSheet(q.book_id);
  renderDetail();
  toast('Zitat entfernt');
}
function renderQuotePreview(book) {
  const qs = qsFor(book.id),
    last = qs[0];
  return `<section class="detail-block quote-summary">
    <div class="quote-heading">
      <p class="eyebrow">Fundstellen</p>
      <h3>Markierungen &amp; Zitate <span class="quote-count">${qs.length || ''}</span></h3>
    </div>
    ${last ? `<button class="quote-peek" data-quote-action="open-quotes" data-quote-book="${esc(book.id)}"><span class="quote-mark">“</span><span>${esc(last.body.slice(0, 185))}${last.body.length > 185 ? ' …' : ''}</span><span class="quote-peek-foot">Alle ${qs.length} anzeigen →</span></button>` : '<p class="quote-empty">Noch keine Zitate gespeichert.</p>'}
    <div class="quote-actions">
      <button type="button" class="small-button" data-quote-action="new-quote" data-quote-book="${esc(book.id)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        Zitat hinzufügen
      </button>
      <button type="button" class="small-button" data-quote-action="pick-file" data-quote-book="${esc(book.id)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
        Importieren
      </button>
    </div>
  </section>`;
}
function quoteMeta(q) {
  const bits = [];
  if (q.marked_at) {
    const d = q.marked_at.match(/^(\d{4})-(\d{2})-(\d{2})T(\d\d):(\d\d)$/);
    if (d) bits.push(`${d[3]}.${d[2]}.${d[1]} · ${d[4]}:${d[5]}`);
  }
  bits.push(q.source === 'tolino' ? 'Tolino' : q.source === 'yomu' ? 'Yomu' : 'Eigene Notiz');
  return bits.join(' · ');
}
function renderQuotesSheet(bookId) {
  const b = state.books.find((x) => x.id === bookId);
  if (!b) return;
  state.quoteTargetBookId = bookId;
  const qs = qsFor(bookId);
  const groups = [];
  for (const q of qs) {
    const chapter = q.chapter?.trim() || 'Ohne Kapitelangabe';
    let g = groups.find((g) => g.name === chapter);
    if (!g) {
      g = { name: chapter, quotes: [] };
      groups.push(g);
    }
    g.quotes.push(q);
  }
  $('#quotesContent').innerHTML =
    `<header class="sheet-header quotes-header"><div><p class="eyebrow">${esc(b.author || 'Meine Bibliothek')}</p><h2>Markierungen</h2><p class="muted small">${esc(b.title)} · ${qs.length} ${qs.length === 1 ? 'Zitat' : 'Zitate'}</p></div><button class="icon-button" data-quote-action="back-detail" aria-label="Zurück zum Buch">×</button></header>
  <div class="quotes-toolbar"><button class="small-button" data-quote-action="pick-file" data-quote-book="${esc(bookId)}">↥ Import</button><button class="small-button" data-quote-action="add-manual">＋ Zitat</button><button class="quote-text-button" data-quote-action="export-md">Markdown ↓</button></div>
  ${!qs.length ? '<div class="empty-quotes">Noch keine Zitate. Importiere eine Tolino-TXT- oder Yomu-Markdown-Datei oder ergänze ein eigenes Zitat.</div>' : groups.map((g) => `<section class="quote-chapter"><h3>${esc(g.name)}</h3>${g.quotes.map((q) => `<article class="quote-card" data-quote-id="${esc(q.id)}"><div class="quote-card-text">${esc(q.body).replace(/\n/g, '<br>')}</div><div class="quote-card-meta"><span>${esc(quoteMeta(q))}</span><div>${q.source_url?.startsWith('yomu://content/annotation/') ? `<a href="${esc(q.source_url)}" class="quote-source-link">Yomu ↗</a>` : ''}<button class="quote-remove" data-quote-action="delete" data-quote-id="${esc(q.id)}" title="Zitat löschen">×</button></div></div></article>`).join('')}</section>`).join('')}`;
}
function openQuotes(bookId) {
  renderQuotesSheet(bookId);
  openSheet('#quotesSheet');
}
function bookMatchScore(b, parsed) {
  const a = QuoteParser.norm(b.title),
    t = QuoteParser.norm(parsed.title),
    author = QuoteParser.norm(b.author),
    au = QuoteParser.norm(parsed.author);
  if (!a || !t) return 0;
  const score = a === t ? 8 : a.includes(t) || t.includes(a) ? 3 : 0;
  return (
    score + (author && au ? (author === au ? 6 : author.includes(au) || au.includes(author) ? 2 : 0) : 0)
  );
}
function chooseMatchingBook(parsed) {
  const ranked = state.books
    .map((b) => ({ b, score: bookMatchScore(b, parsed) }))
    .sort((x, y) => y.score - x.score);
  return ranked[0]?.score >= 8 ? ranked[0].b : null;
}
async function importQuoteFile(file) {
  if (!file) return;
  if (!/\.(txt|md)$/i.test(file.name)) {
    toast('Bitte TXT oder Markdown wählen');
    return;
  }
  try {
    const parsed = QuoteParser.parse(await file.text(), file.name);
    const preferred = state.books.find((b) => b.id === quoteImportTarget) || chooseMatchingBook(parsed);
    quoteImportDraft = { ...parsed, filename: file.name };
    const options = state.books
      .slice()
      .sort(
        (a, b) =>
          bookMatchScore(b, parsed) - bookMatchScore(a, parsed) || a.title.localeCompare(b.title, 'de'),
      );
    const sameAsTarget = preferred && bookMatchScore(preferred, parsed) < 3;
    $('#quotesImportContent').innerHTML =
      `<div class="sheet-header"><div><p class="eyebrow">Datei erkannt · ${parsed.format === 'yomu' ? 'Yomu' : 'Tolino / Notulator'}</p><h2>Markierungen importieren</h2></div><button class="icon-button" data-action="close-overlays" aria-label="Schließen">×</button></div>
      <div class="quote-import-summary"><strong>${esc(parsed.title)}</strong><span>${esc(parsed.author || 'Autor unbekannt')} · ${parsed.highlights.length} Markierungen</span></div>
      <label class="quote-import-book-label">Zu welchem Buch?<select id="quoteImportBook" class="select-field">
        <option value="__new__" ${!preferred ? 'selected' : ''}>＋ Neues Buch aus Export anlegen</option>
        ${options.map((b) => `<option value="${esc(b.id)}" ${preferred?.id === b.id ? 'selected' : ''}>${esc(b.title)} · ${esc(b.author || '—')}</option>`).join('')}
      </select></label>
      ${sameAsTarget ? '<p class="quote-warning">Titel und Autor unterscheiden sich vom ausgewählten Buch. Bitte die Zuordnung prüfen.</p>' : ''}
      <div class="quote-import-samples"><p class="eyebrow">Vorschau</p>${parsed.highlights
        .slice(0, 3)
        .map(
          (q) =>
            `<div><strong>${esc(q.chapter || 'Zitat')}</strong><p>${esc(q.text.slice(0, 160))}${q.text.length > 160 ? ' …' : ''}</p></div>`,
        )
        .join('')}</div>
      <button class="primary-button" data-quote-action="confirm-import">${parsed.highlights.length} Markierungen übernehmen</button>`;
    openSheet('#quotesImportSheet');
  } catch (err) {
    console.warn(err);
    toast(err.message || 'Datei konnte nicht gelesen werden');
  }
}
async function confirmQuoteImport() {
  if (!quoteImportDraft) return;
  const parsed = quoteImportDraft;
  const chosen = $('#quoteImportBook').value;
  let book = state.books.find((b) => b.id === chosen);
  if (!book) {
    book = normalizeBook({
      id: uuid(),
      title: parsed.title || 'Unbekannter Titel',
      author: parsed.author || '',
      format: 'ebook',
      status: 'unread',
      created_at: new Date().toISOString(),
    });
    state.books.unshift(book);
    if (!(await persistBook(book))) return;
    void autoCompleteNewBook(book);
  } else if (bookMatchScore(book, parsed) < 3) {
    if (
      !confirm(
        `Die Exportdatei heißt „${parsed.title}“, das gewählte Buch „${book.title}“. Trotzdem zuordnen?`,
      )
    )
      return;
  }
  const known = new Set(qsFor(book.id).map((q) => q.fingerprint));
  const now = Date.now();
  const fresh = [];
  for (const item of parsed.highlights) {
    if (known.has(item.fingerprint)) continue;
    known.add(item.fingerprint);
    fresh.push({
      id: uuid(),
      book_id: book.id,
      body: item.text,
      chapter: item.chapter || '',
      marked_at: item.marked_at || null,
      source: item.source,
      source_url: item.source_url || null,
      location: item.location || null,
      fingerprint: item.fingerprint,
      created_at: new Date(now + fresh.length).toISOString(),
    });
  }
  if (fresh.length && !(await saveQuotes(fresh))) return;
  quoteImportDraft = null;
  quoteImportTarget = null;
  renderAll();
  openQuotes(book.id);
  toast(
    `${fresh.length} Markierungen übernommen${parsed.highlights.length - fresh.length ? ` · ${parsed.highlights.length - fresh.length} bereits vorhanden` : ''}`,
  );
}
function openManualQuote() {
  const b = state.books.find((b) => b.id === state.quoteTargetBookId);
  if (!b) return;
  $('#quotesContent').innerHTML =
    `<div class="sheet-header"><div><p class="eyebrow">${esc(b.title)}</p><h2>Zitat hinzufügen</h2></div><button class="icon-button" data-quote-action="return-list" aria-label="Zurück">×</button></div>
    <form id="manualQuoteForm" class="manual-form quote-manual-form"><label>Zitat<textarea name="body" rows="6" required placeholder="Text des Zitats …"></textarea></label><label>Kapitel / Fundstelle <small>optional</small><input name="chapter" placeholder="Kapitelname"></label><button class="primary-button" type="submit">Zitat speichern</button></form>`;
}
async function saveManualQuote(form) {
  const f = new FormData(form),
    body = String(f.get('body') || '').trim(),
    chapter = String(f.get('chapter') || '').trim();
  if (!body) return;
  const fingerprint = QuoteParser.fingerprint(body),
    bid = state.quoteTargetBookId;
  if (qsFor(bid).some((q) => q.fingerprint === fingerprint)) {
    toast('Zitat ist schon vorhanden');
    return;
  }
  if (
    !(await saveQuotes([
      {
        id: uuid(),
        book_id: bid,
        body,
        chapter,
        source: 'manual',
        source_url: null,
        location: null,
        marked_at: null,
        fingerprint,
        created_at: new Date().toISOString(),
      },
    ]))
  )
    return;
  renderQuotesSheet(bid);
  renderDetail();
  toast('Zitat gespeichert');
}
function saveDownload(filename, text, type) {
  const blob = new Blob([text], { type }),
    href = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1500);
}
function exportQuotesMd(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  let md = `# ${book.title}\n\n${book.author || ''}\n\n## Markierungen\n\n`;
  for (const q of qsFor(bookId))
    md += `${q.chapter ? '### ' + q.chapter + '\n\n' : ''}${q.body
      .split('\n')
      .map((l) => '> ' + l)
      .join('\n')}\n\n_${quoteMeta(q)}_\n\n---\n\n`;
  saveDownload(
    (book.title || 'Zitate').replace(/[\\/:*?"<>|]/g, '-') + ' - Markierungen.md',
    md,
    'text/markdown;charset=utf-8',
  );
}
function exportCompleteBackup() {
  if (writesInFlight || (cloud && (state.syncMode !== 'supabase' || syncError || pending.length))) {
    toast('Bitte zuerst vollständig abgleichen');
    return;
  }
  saveDownload(
    `meine-bibliothek-komplett-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify({ format: 'meine-bibliothek-v06', books: state.books, quotes: state.quotes }, null, 2),
    'application/json',
  );
}
async function importCompleteBackup(file) {
  try {
    if (CONFIG.supabaseUrl && !state.user)
      throw Error(
        'Bitte zuerst bei Supabase anmelden. Ein lokaler Import würde beim nächsten Login nicht automatisch synchronisiert.',
      );
    if (state.user && state.syncMode !== 'supabase')
      throw Error('Serverdaten sind noch nicht geladen. Bitte Verbindung prüfen und erneut versuchen.');
    const obj = JSON.parse(await file.text());
    validateBackup(obj);
    if (state.user && !(await pullFromSupabase()))
      throw Error('Supabase konnte nicht geladen werden. Import abgebrochen.');
    const { newBooks, newQuotes } = await planBackup(obj, state, QuoteParser.fingerprint);
    if (!newBooks.length && !newQuotes.length) {
      toast('Backup bereits vollständig vorhanden · nichts geändert');
      return true;
    }
    if (
      !confirm(
        `Dieses Backup wird nur ERGÄNZT, nicht vollständig zurückgesetzt.\n\n${newBooks.length} neue Bücher und ${newQuotes.length} neue Zitate übernehmen? Bereits vorhandene Angaben bleiben unverändert.`,
      )
    )
      return false;
    if (state.user && state.supabase) {
      // Server first; never report a local success before Supabase confirms it.
      // A partial server import can be retried: duplicate keys are ignored.
      if (newBooks.length) {
        const { error } = await state.supabase.from(CONFIG.tableName || 'books').upsert(
          newBooks.map((b) => ({ ...b, user_id: state.user.id })),
          { onConflict: 'id', ignoreDuplicates: true },
        );
        if (error)
          throw Error(
            'Bücher konnten nicht online gespeichert werden. Bitte den Import später erneut versuchen.',
          );
      }
      if (newQuotes.length) {
        const { error } = await state.supabase.from('book_quotes').upsert(
          newQuotes.map((q) => ({ ...q, user_id: state.user.id })),
          { onConflict: 'user_id,book_id,fingerprint', ignoreDuplicates: true },
        );
        if (error) {
          await pullFromSupabase();
          throw Error(
            'Bücher wurden teilweise übernommen, Zitate aber nicht vollständig. Bitte Import wiederholen.',
          );
        }
      }
      if (!(await pullFromSupabase()))
        throw Error(
          'Import erfolgte, aber der anschließende Supabase-Abgleich schlug fehl. Bitte später erneut laden.',
        );
    } else {
      state.books.unshift(...newBooks);
      state.quotes.push(...newQuotes);
      if (!saveLocal()) {
        state.books.splice(0, newBooks.length);
        state.quotes.splice(-newQuotes.length, newQuotes.length);
        return false;
      }
      for (const b of newBooks) confirmedBooks.set(b.id, structuredClone(b));
      renderAll();
    }
    toast(`${newBooks.length} Bücher, ${newQuotes.length} Zitate aus Backup ergänzt`);
    return true;
  } catch (e) {
    console.warn('Backup-Import fehlgeschlagen', e);
    toast(e.message || 'Backup nicht lesbar');
    return false;
  }
}
function bindQuoteEvents() {
  document.addEventListener(
    'click',
    async (e) => {
      const btn = e.target.closest('[data-quote-action]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const action = btn.dataset.quoteAction;
      if (action === 'pick-file') {
        quoteImportTarget = btn.dataset.quoteBook || null;
        $('#quotesFile').value = '';
        $('#quotesFile').click();
      } else if (action === 'open-quotes') openQuotes(btn.dataset.quoteBook);
      else if (action === 'back-detail') {
        openBook(state.quoteTargetBookId);
      } else if (action === 'return-list') renderQuotesSheet(state.quoteTargetBookId);
      else if (action === 'confirm-import') await confirmQuoteImport();
      else if (action === 'new-quote') {
        state.quoteTargetBookId = btn.dataset.quoteBook;
        openManualQuote();
        openSheet('#quotesSheet');
      } else if (action === 'add-manual') openManualQuote();
      else if (action === 'export-md') exportQuotesMd(state.quoteTargetBookId);
      else if (action === 'delete') {
        if (confirm('Dieses Zitat löschen?')) await removeQuote(btn.dataset.quoteId);
      } else if (action === 'export-full') exportCompleteBackup();
    },
    true,
  );
  $('#quotesFile').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (f) await importQuoteFile(f);
    e.target.value = '';
  });
  $('#completeBackupFile').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (f) await importCompleteBackup(f);
    e.target.value = '';
  });
  $('#quotesSheet').addEventListener('submit', async (e) => {
    if (e.target.id !== 'manualQuoteForm') return;
    e.preventDefault();
    await saveManualQuote(e.target);
  });
}

boot();
