import test from 'node:test';
import assert from 'node:assert/strict';
import { readAll, ownerKey, mergeChanges, writeBook, changes } from '../data.js';
import { completedIn, statusPatch, stars } from '../books.js';
import { matchScore, makeMetadataPatch, searchBookCatalog } from '../metadata.js';
import { prepareDescriptionForDisplay as display } from '../description-text.js';
import '../quote-parser.js';
test('storage is account specific', () => assert.notEqual(ownerKey('quotes', 'a'), ownerKey('quotes', 'b')));
function client(rows, count = rows.length) {
  return {
    from() {
      return {
        select() {
          return this;
        },
        eq() {
          return this;
        },
        order() {
          return this;
        },
        range(start) {
          return { data: rows.slice(start, start + 2), count };
        },
      };
    },
  };
}
const rows = Array.from({ length: 5 }, (_, i) => ({ id: String(i), user_id: 'a' }));
test('pages including capped responses', async () =>
  assert.deepEqual(await readAll(client(rows), 'books', 'a', false), rows));
test('reject incomplete, duplicate or wrong owner', async () => {
  for (const c of [client(rows, 6), client([...rows, rows[0]]), client([{ id: 'b', user_id: 'b' }])])
    await assert.rejects(readAll(c, 'books', 'a', true));
});
test('two devices editing the same book', async () => {
  const base = { id: '1', user_id: 'a', notes: '', current_page: 1, updated_at: '1' };
  const next = { ...base, notes: 'new' };
  let server = { ...base, current_page: 3, updated_at: '2' };
  const db = {
    from() {
      let update, version;
      return {
        select() {
          return this;
        },
        eq(k, v) {
          if (k === 'updated_at') version = v;
          return this;
        },
        update(fields) {
          update = fields;
          return this;
        },
        maybeSingle() {
          if (!update) return { data: server };
          if (!server || server.updated_at !== version) return { data: null };
          return { data: { ...server, ...update } };
        },
      };
    },
  };
  const save = () => writeBook(db, 'books', 'a', base, next, (x) => x);
  assert.deepEqual(await save(), { ...server, notes: 'new' });
  server.notes = 'other';
  await assert.rejects(save(), /Konflikt/);
  server = null;
  await assert.rejects(save(), /gelöscht/);
  assert.deepEqual(changes(base, next), { notes: 'new' });
});
test('status transitions and half stars', () => {
  const done = statusPatch({ pages: 90 }, 'finished', '2026-01-01');
  assert.ok(completedIn(done, 2026));
  assert.equal(done.current_page, 90);
  assert.ok(!completedIn({ ...done, status: 'wishlist' }, 2026));
  assert.equal(stars(4.5), '★★★★½');
});
test('author match and personal fields', () => {
  const candidate = { title: 'James', author: 'David Wengrow' };
  assert.equal(matchScore({ ...candidate, author: 'David' }, candidate), 0);
  assert.ok(matchScore({ ...candidate, author: 'Wengrow' }, candidate) > 0.8);
  assert.deepEqual(
    makeMetadataPatch({ pages: 32 }, { pages: 40, rating: 5, notes: 'new', language: 'Deutsch' }),
    { language: 'Deutsch' },
  );
});
test('ISBN X and irrelevant results use Google fallback', async (t) => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url);
    return Response.json(
      url.includes('googleapis')
        ? {
            items: [
              {
                volumeInfo: {
                  title: 'Test',
                  industryIdentifiers: [{ type: 'ISBN_10', identifier: '080442957X' }],
                },
              },
            ],
          }
        : { docs: [{ title: 'Other' }] },
    );
  });
  assert.equal((await searchBookCatalog('080442957X'))[0]?.source, 'Google Books');
  assert.match(urls[0], /isbn%3A080442957X/);
});
test('only clear press intros with substantial synopsis', () => {
  const plot = 'In Berlin beginnt eine Geschichte. '.repeat(5).trim();
  for (const intro of ['SPIEGEL-Bestseller', '„Sehr gut“ – Die Zeit', 'New York Times Bestseller']) {
    assert.equal(display(intro + '\n\n' + plot, 'Apple Books').text, plot);
    assert.equal(display(intro, 'Apple Books').text, intro);
  }
  assert.equal(display('Der SPIEGEL-Bestseller lag vor ihr.\n\n' + plot, 'Apple Books').omittedIntro, '');
});
test('Yomu and Notulator', () => {
  for (const [text, name] of [
    ['# Buch\n## Anmerkungen\n> Hallo', 'a.md'],
    ['Buch\nAnmerkungen\n- 01.02.2025 13:15\nHallo', 'a.txt'],
  ])
    assert.equal(QuoteParser.parse(text, name).highlights[0].text, 'Hallo');
});
import { validateBackup, planBackup } from '../backup.js';
import { readFileSync, existsSync } from 'node:fs';
import { perlentaucherLinkForBook } from '../reviews.js';
import { appleCandidate } from '../apple-books.js';
const backup = {
  format: 'meine-bibliothek-v06',
  books: ['a', 'b'].map((id) => ({ title: 'Ein Buch', id, notes: id })),
  quotes: [{ book_id: 'b', id: 'q', body: 'Text', created_at: '2026-01-01T10:00:00Z' }],
};
test('legacy IDs survive restore, retry and partial restore', async () => {
  validateBackup(backup);
  const plan = (state) => planBackup(backup, state, QuoteParser.fingerprint);
  const { newBooks: books, newQuotes: quotes } = await plan({ books: [], quotes: [] });
  assert.equal(books.length, 2);
  assert.equal(quotes[0].book_id, books[1].id);
  assert.deepEqual(await plan({ books, quotes: [] }), { newBooks: [], newQuotes: quotes });
  assert.deepEqual(await plan({ books, quotes }), { newBooks: [], newQuotes: [] });
});
test('reject orphaned quotes, duplicate IDs and invalid values', () => {
  assert.throws(() => validateBackup({ ...backup, books: backup.books.slice(0, 1) }));
  assert.throws(() => validateBackup({ ...backup, books: backup.books.concat(backup.books) }));
  assert.throws(() => validateBackup({ ...backup, books: [{ id: 'b', title: 'Test', pages: '?' }] }));
});
test('versioned imports match precache and build', () => {
  const read = (file) => readFileSync(file, 'utf8');
  const version = read('app.js').match(/APP_BUILD\s*=\s*['"]V([^'"]+)/)[1];
  const sw = read('sw.js');
  const cached = Array.from(sw.matchAll(/['"]\.\/([^'"]+)['"]/g), (m) => m[1]);
  for (const entry of cached) assert.ok(existsSync(entry.split('?')[0]), entry);
  for (const file of [
    'index.html',
    ...cached.filter((s) => s.includes('.js?')).map((s) => s.split('?')[0]),
  ]) {
    for (const [, name, v] of read(file).matchAll(/['"](?:\.\/)?([\w-]+\.(?:js|css))\?v=([^'"]+)['"]/g)) {
      assert.equal(v, version);
      assert.ok(cached.includes(name + '?v=' + v), name);
    }
  }
});
test('review links and high resolution Apple covers', () => {
  assert.ok(perlentaucherLinkForBook({ author: 'Percival Everett', title: 'James' }).direct);
  assert.ok(!perlentaucherLinkForBook({ author: 'Unbekannt', title: 'James' }).direct);
  assert.match(appleCandidate({ artworkUrl100: 'https://example.org/100x100bb.jpg' }).cover_url, /600x600bb/);
});

test('cover preferences are specific to account, book and artwork', async () => {
  const { coverKey, portraitURL } = await import('../cover-fit.js');
  const src = 'https://is1-ssl.mzstatic.com/image/thumb/Publication/test.jpg/100x100cc.jpg';
  const base = await coverKey('a', '1', src);
  assert.notEqual(base, await coverKey('b', '1', src));
  assert.notEqual(base, await coverKey('a', '2', src));
  assert.notEqual(base, await coverKey('a', '1', src + '?new'));
  assert.ok(!base.includes(src));
  assert.equal(portraitURL(src), src.replace('100x100cc', '600x600bb'));
  assert.equal(portraitURL(src.replace('mzstatic.com', 'mzstatic.com.example.org')), null);
  assert.equal(portraitURL(src.replace('100x100cc', '600x600bb')), null);
});
