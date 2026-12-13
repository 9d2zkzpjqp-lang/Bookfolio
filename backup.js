import { normalizeBook } from './books.js?v=0.8.0-rc11-dev';
export const IMPORT_FIELDS = [
  'id',
  'title',
  'author',
  'isbn',
  'cover_url',
  'status',
  'rating',
  'pages',
  'current_page',
  'published_year',
  'started_at',
  'finished_at',
  'format',
  'language',
  'genres',
  'notes',
  'description',
  'description_source',
  'description_source_url',
  'created_at',
];
export function duplicateBook(a, b) {
  const ax = String(a.isbn || '').replace(/[^0-9X]/gi, ''),
    bx = String(b.isbn || '').replace(/[^0-9X]/gi, '');
  if (ax && bx) return ax === bx;
  const norm = (x) =>
    String(x || '')
      .normalize('NFKC')
      .toLocaleLowerCase('de-DE')
      .replace(/[^\p{L}\p{N}]/gu, '');
  return norm(a.title) === norm(b.title) && norm(a.author) === norm(b.author);
}

// A legacy local ID must map to the same UUID on every retry.
async function stableId(id) {
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return String(id).toLowerCase();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bookfolio-v06:' + id));
  const hex = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    '8' + hex.slice(13, 16),
    'a' + hex.slice(17, 20),
    hex.slice(20, 32),
  ].join('-');
}
export function validateBook(b) {
  if (!b || typeof b.title !== 'string' || !b.title.trim()) throw Error('Buchtitel fehlt');
  for (const k of ['pages', 'current_page', 'published_year', 'rating']) {
    if (b[k] != null && (!Number.isFinite(b[k]) || b[k] < 0 || (k === 'rating' && b[k] > 5)))
      throw Error('Ungültige Zahl im Buch');
  }
  for (const k of ['started_at', 'finished_at'])
    if (b[k] && (!/^\d{4}-\d{2}-\d{2}$/.test(b[k]) || !Number.isFinite(Date.parse(b[k]))))
      throw Error('Ungültiges Lesedatum');
  for (const k of ['author', 'notes', 'description', 'isbn', 'cover_url'])
    if (b[k] != null && typeof b[k] !== 'string') throw Error('Ungültiges Buchfeld');
}
export function validateBackup(obj) {
  if (obj?.format !== 'meine-bibliothek-v06' || !Array.isArray(obj.books) || !Array.isArray(obj.quotes))
    throw Error('Bitte ein vollständiges Bookfolio-Backup wählen.');
  if (obj.books.length > 10000 || obj.quotes.length > 50000)
    throw Error('Die Sicherung ist für diesen Import ungewöhnlich groß. Bitte getrennt prüfen.');
  if (
    obj.books.some((b) => !b || !String(b.title || '').trim()) ||
    obj.quotes.some((q) => !q || !String(q.body || '').trim())
  )
    throw Error('Die Sicherung enthält Bücher oder Zitate ohne Inhalt. Nichts übernommen.');

  const bookIds = obj.books.map((b) => String(b.id || ''));
  if (bookIds.some((id) => !id) || new Set(bookIds).size !== bookIds.length)
    throw Error('Doppelte oder fehlende Buch-IDs in der Sicherung. Nichts übernommen.');
  const quoteIds = obj.quotes.map((q) => String(q.id || ''));
  if (quoteIds.some((id) => !id) || new Set(quoteIds).size !== quoteIds.length)
    throw Error('Doppelte oder fehlende Zitat-IDs in der Sicherung. Nichts übernommen.');
  const inputIds = new Set(bookIds);
  if (obj.quotes.some((q) => !inputIds.has(String(q.book_id))))
    throw Error(
      'Mindestens ein Zitat verweist auf ein Buch, das nicht in der Sicherung steht. Nichts übernommen.',
    );

  obj.books.forEach(validateBook);
}
export async function planBackup(obj, state, fingerprintOf) {
  const newBooks = [],
    idMap = new Map(),
    existingById = new Map(state.books.map((b) => [b.id, b]));
  for (const raw of obj.books) {
    const id = await stableId(raw.id);
    const byId = existingById.get(id);
    if (byId && !duplicateBook(byId, raw))
      throw Error(
        `ID-Konflikt bei „${raw.title}“: vorhandenes Buch hat andere bibliografische Daten. Nichts übernommen.`,
      );
    const existing = byId;
    if (existing) {
      idMap.set(raw.id, existing.id);
      continue;
    }
    const clean = Object.fromEntries(
      IMPORT_FIELDS.filter((k) => Object.hasOwn(raw, k)).map((k) => [k, raw[k]]),
    );
    clean.id = id;
    const book = normalizeBook(clean);
    newBooks.push(book);
    idMap.set(raw.id, book.id);
  }
  const existingQuotes = new Map(state.quotes.map((q) => [`${q.book_id}/${q.fingerprint}`, q]));
  const occupiedIds = new Set(state.quotes.map((q) => q.id));
  const allIds = new Set([...state.books, ...newBooks].map((b) => b.id));
  const newQuotes = [];
  for (const item of obj.quotes) {
    const bookId = idMap.get(item.book_id);
    if (!allIds.has(bookId)) throw Error('Ein Zitat konnte keinem Buch zugeordnet werden.');
    const fingerprint = item.fingerprint || fingerprintOf(String(item.body));
    const key = `${bookId}/${fingerprint}`;
    if (existingQuotes.has(key)) {
      if (existingQuotes.get(key).body !== item.body) throw Error('Zitatkonflikt. Nichts übernommen.');
      continue;
    }
    existingQuotes.set(key, item);
    const id = await stableId(item.id);
    if (occupiedIds.has(id)) throw Error('ID-Konflikt bei einem Zitat.');
    occupiedIds.add(id);
    newQuotes.push({
      id,
      book_id: bookId,
      body: String(item.body),
      chapter: String(item.chapter || ''),
      marked_at: item.marked_at || null,
      source: ['tolino', 'yomu', 'manual'].includes(item.source) ? item.source : 'manual',
      source_url: item.source_url || null,
      location: item.location || null,
      fingerprint,
      created_at: item.created_at || new Date().toISOString(),
    });
  }

  return { newBooks, newQuotes };
}
