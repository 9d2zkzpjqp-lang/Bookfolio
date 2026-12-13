const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = process.env.SCREENSHOTS;
const fixture = {
  format: 'meine-bibliothek-v06',
  books: ['A', 'B'].map((notes) => ({
    title: 'James in Selbstzeugnissen und Bilddokumenten',
    author: 'Percival Everett',
    notes,
    id: randomUUID(),
    rating: notes === 'A' ? 4.5 : null,
    pages: 300,
    started_at: '2026-02-01',
    status: 'finished',
    finished_at: '2026-03-01',
  })),
  quotes: [],
};
fixture.quotes.push({ id: randomUUID(), book_id: fixture.books[1].id, body: 'Zitat B' });
let cloud = false;
const server = http.createServer((req, res) => {
  const file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
  if (
    !/^[a-z0-9.-]+$/.test(file) ||
    !fs.existsSync(path.join(root, file)) ||
    !fs.statSync(path.join(root, file)).isFile()
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    'content-type',
    {
      js: 'text/javascript',
      ttf: 'font/ttf',
      css: 'text/css',
      html: 'text/html',
      webmanifest: 'application/manifest+json',
      png: 'image/png',
      svg: 'image/svg+xml',
    }[file.split('.').pop()] || 'text/plain',
  );
  res.end(
    file === 'config.js'
      ? 'window.BOOKSHELF_CONFIG=' +
          JSON.stringify(
            cloud
              ? {
                  supabaseUrl: 'https://example.invalid',
                  supabasePublishableKey: 'mock',
                  useDemoData: false,
                  previewMode: true,
                }
              : { useDemoData: false },
          )
      : fs.readFileSync(path.join(root, file)),
  );
});
async function run() {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  });
  try {
    const errors = [];
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const page = async (init) => {
      const p = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
      p.setDefaultTimeout(4000);
      p.on('dialog', (d) => d.accept());
      p.on('pageerror', (err) => {
        errors.push(err.message);
        console.error(err.message);
      });
      await p.context().route('**/*', (r) => {
        if (r.request().url().startsWith(url)) return r.continue();
        if (r.request().url().startsWith('https://cdn.jsdelivr.net/'))
          return r.fulfill({
            contentType: 'text/javascript',
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: `
 const user={id:localStorage.second?'second':'a',email:'test@example.invalid'};
 export function createClient(){return {auth:{
 getSession:async()=>({data:{session:localStorage.out?null:{user}}}),onAuthStateChange(){},
 signOut:async()=>{localStorage.out='yes';return {}}
 },from(table){return {select(){return this},eq(){return this},order(){return this},
 update(){throw Error('offline')},
 range(){return {count:table==='books'?1:0,data:table==='books'?[{id:'b',title:localStorage.second?'Zweites Konto':'Privat',author:'Autor',user_id:user.id,updated_at:'v1',status:'reading'}]:[]}}}}}}
 `,
          });
        return r.abort();
      });
      if (init) await p.addInitScript(init);
      await p.goto(url);
      return p;
    };
    const p = await page(async () => {
      if (!sessionStorage.started) {
        sessionStorage.started = 'yes';
        await caches.open('bookfolio-v080-rc10');
      }
    });
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.waitForFunction(async () => !(await caches.keys()).includes('bookfolio-v080-rc10'));
    console.log('Legacy cache cleanup OK');
    const restore = () =>
      p.setInputFiles('#completeBackupFile', {
        name: 'backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(fixture)),
      });
    await restore();
    await p.waitForSelector('#bookGrid button:nth-child(2)');
    const snapshot = () => p.evaluate(() => JSON.parse(localStorage['bookfolio-snapshot']));
    const result = await snapshot();
    assert.deepEqual(
      result.books.map((b) => b.notes),
      ['A', 'B'],
    );
    assert.equal(result.quotes[0].book_id, result.books[1].id);
    await restore();
    await p.waitForFunction(() =>
      document.querySelector('#toast').textContent.includes('vollständig vorhanden'),
    );
    assert.deepEqual(await snapshot(), result);
    console.log('Backup, separate editions and retry OK');
    await p.waitForSelector('#toast.show', { state: 'hidden' });
    const shot = async (name) => {
      await p.waitForTimeout(330);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (output) await p.screenshot({ path: path.join(output, name + '.png') });
    };
    for (const [width, height] of [
      [320, 690],
      [390, 844],
      [820, 1180],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height });
      await shot(width + '-library');
      assert.ok(await p.locator('.filter-row-wrap').evaluate((el) => el.scrollWidth <= el.clientWidth));
      const more = p.locator('#moreStatuses');
      assert.equal(await more.isVisible(), width <= 610);
      if (width <= 610) {
        for (const status of ['unread', 'wishlist', 'abandoned']) {
          await more.selectOption(status);
          assert.equal(await p.locator('.book-card').count(), 0);
          assert.ok(
            await p
              .locator('.filter-row-wrap')
              .evaluate((el) => el.scrollWidth <= el.clientWidth && el.clientHeight <= 52),
          );
        }
        await p.click('[data-filter=all]');
        assert.equal(await more.inputValue(), '');
      }
      await p.click('.library-header [data-layout=list]');
      assert.equal(await p.locator('.book-list .book-card').count(), 2);
      assert.match(await p.innerText('.book-list'), /1 Zitat/);
      await shot(width + '-list');
      if (width === 390) {
        await p.reload();
        await p.waitForSelector('.book-list .book-card');
        await p.click('[data-filter=finished]');
        assert.equal(await p.locator('.book-list .book-card').count(), 2);
        await p.click('[data-filter=all]');
      }
      await p.click(`.book-card[data-book-id="${result.books[0].id}"]`);
      await shot(width + '-book');
      await p.evaluate(() => document.fonts.ready);
      if (width <= 390) {
        const cover = await p.locator('.journal-cover').boundingBox();
        const title = await p.locator('.journal-intro h2').boundingBox();
        assert.ok(cover.width >= (width === 390 ? 147 : 85));
        assert.ok(cover.x + cover.width < title.x && title.width >= 179);
      }
      assert.ok(
        await p.locator('.journal-intro h2').evaluate((title) => {
          const text = title.firstChild;
          return ['Selbstzeugnissen', 'Bilddokumenten'].every((word) => {
            const start = text.data.indexOf(word);
            const range = document.createRange();
            range.setStart(text, start);
            range.setEnd(text, start + word.length);
            return range.getClientRects().length === 1 && title.scrollWidth <= title.clientWidth;
          });
        }),
      );
      const picker = p.locator('.journal-intro #readingStatus');
      const rating = await p.locator('.journal-intro .rating-line').boundingBox();
      const bounds = await picker.boundingBox();
      assert.ok(bounds.y >= rating.y + rating.height && bounds.height >= 44);
      for (const status of ['unread', 'wishlist', 'abandoned', 'reading', 'finished']) {
        const previous = await picker.elementHandle();
        await picker.selectOption(status);
        await p.waitForFunction(el => !el.isConnected, previous);
        assert.equal(await picker.inputValue(), status);
        assert.equal(await p.locator('.journal-status').count(), status === 'reading' ? 1 : 0);
        if (status === 'reading') {
          const progress = await p.locator('.journal-status').boundingBox();
          const control = await picker.boundingBox();
          assert.ok(progress.y >= control.y + control.height);
          assert.match(await p.innerText('.status-date'), /Seit/);
          assert.ok(await p.isVisible('.journal-status [data-quick-page]'));
        }
      }
      const section = p.locator('.quote-summary');
      assert.equal(await section.locator('button').count(), 2);
      const [add, upload] = await section
        .locator('button')
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
      assert.ok(Math.abs(add.width - upload.width) < 1 && add.height === upload.height);
      assert.ok(add.height >= 44);
      if (width === 320) assert.ok(add.bottom < upload.top && add.left === upload.left);
      else assert.ok(add.right < upload.left);
      if (output) await section.screenshot({ path: path.join(output, width + '-quotes.png') });
      assert.match(await p.innerText('.rating-line'), /★★★★½.*4,5/);
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('.sheet.open').count(), 0);
      await p.click(`.book-card[data-book-id="${result.books[1].id}"]`);
      const unrated = p.getByRole('img', { name: 'Noch nicht bewertet' });
      assert.equal(await unrated.innerText(), '☆☆☆☆☆');
      await p.keyboard.press('Escape');
      await p.click('[data-action=open-settings]');
      await shot(width + '-settings');
      await p.locator('.settings-group summary').filter({ hasText: 'Darstellung' }).click();
      await p.click('#settingsSheet [data-layout=grid]');
      assert.equal(await p.getAttribute('.library-header [data-layout=grid]', 'aria-pressed'), 'true');
      await p.locator('.settings-group summary').filter({ hasText: 'Darstellung' }).click();
      await p.keyboard.press('Escape');
      await p.click('[data-nav=stats]');
      await shot(width + '-stats');
      await p.click('[data-nav=library]');
      console.log(width, 'layout OK');
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click(`.book-card[data-book-id="${result.books[0].id}"]`);
    await p.selectOption('#readingStatus', 'wishlist');
    await p.waitForFunction(
      () =>
        document.querySelector('#libraryMeta').textContent.includes('1 dieses Jahr') ||
        new Date().getFullYear() !== 2026,
    );
    const [chooser] = await Promise.all([
      p.waitForEvent('filechooser'),
      p.click('.quote-actions [data-quote-action=pick-file]'),
    ]);
    assert.equal(await chooser.element().getAttribute('id'), 'quotesFile');
    await chooser.setFiles([]);
    await p.click('[data-quote-action=new-quote]');
    await p.fill('#manualQuoteForm textarea', 'Erstes Zitat');
    await p.click('#manualQuoteForm button');
    await p.waitForSelector('.quotes-toolbar');
    assert.equal((await snapshot()).quotes.length, 2);
    await p.keyboard.press('Escape');
    await p.click(`.book-card[data-book-id="${result.books[0].id}"]`);
    const target = await p
      .locator('.quote-actions [data-quote-action=pick-file]')
      .getAttribute('data-quote-book');
    assert.equal((await snapshot()).quotes.find((q) => q.body === 'Erstes Zitat').book_id, target);
    const [importer] = await Promise.all([
      p.waitForEvent('filechooser'),
      p.click('.quote-actions [data-quote-action=pick-file]'),
    ]);
    await importer.setFiles({
      name: 'James.md',
      mimeType: 'text/markdown',
      buffer: Buffer.from(`# ${fixture.books[1].title}\n## Anmerkungen\n> Aus Yomu importiert`),
    });
    assert.equal(await p.inputValue('#quoteImportBook'), target);
    await p.click('[data-quote-action=confirm-import]');
    await p.waitForSelector('.quotes-toolbar');
    const imported = (await snapshot()).quotes;
    assert.equal(imported.length, 3);
    assert.equal(imported.find((q) => q.body === 'Aus Yomu importiert').book_id, target);
    assert.equal(imported.find((q) => q.body === 'Zitat B').book_id, fixture.books[1].id);
    console.log('Manual quote and Yomu import assigned to the selected edition OK');
    await p.keyboard.press('Escape');
    await p.click(`.book-card[data-book-id="${result.books[0].id}"]`);
    await p.click('[data-action=book-menu-toggle]');
    await p.click('#bookMenu [data-action=edit-book]');
    await p.selectOption('#editBookForm [name=rating]', '3.5');
    await p.locator('#editBookForm').evaluate((f) => f.requestSubmit());
    await p.waitForSelector('.rating-line');
    assert.match(await p.innerText('.rating-line'), /3,5/);
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector('.book-card');
    console.log('Status, manual quote, editing and offline restart OK');
    await p.close();
    const limited = await page(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('bookfolio-snapshot')) throw new DOMException('Full', 'QuotaExceededError');
        return set.call(this, key, value);
      };
    });
    await limited.click('.nav-new');
    await limited.click('[data-add-mode=manual]');
    await limited.fill('#manualAddForm [name=title]', 'Unbestätigt');
    await limited.click('#manualAddForm button');
    await limited.waitForFunction(() =>
      document.querySelector('#toast').textContent.includes('Gerätespeicher'),
    );
    assert.equal(await limited.locator('.book-card').count(), 0);
    await limited.close();
    console.log('Storage error rollback OK');
    cloud = true;
    const c = await page(() => {
      localStorage.setItem(
        'meine-bibliothek-v02',
        JSON.stringify([{ title: 'Fremdes Buch', user_id: 'other' }]),
      );
      localStorage.setItem(
        'bookfolio-lokale-rettung-v080',
        JSON.stringify({ books: [{ title: 'Fremd', user_id: 'other' }], quotes: [] }),
      );
    });
    await c.waitForSelector('.book-card');
    assert.equal(await c.locator('.recovery-notice').count(), 0);
    assert.ok(!(await c.innerText('body')).includes('Fremdes Buch'));
    await c.locator('.book-card').first().click();
    await c.selectOption('#readingStatus', 'abandoned');
    await c.keyboard.press('Escape');
    await c.click('[data-action=open-settings]');
    await c.waitForSelector('[data-retry]');
    await c.reload();
    await c.click('[data-action=open-settings]');
    await c.waitForSelector('[data-retry]');
    await c.click('#authSettingsCard > summary');
    await Promise.all([c.waitForEvent('load'), c.click('#signOutButton')]);
    assert.equal(await c.locator('.book-card').count(), 0);
    assert.ok(!(await c.innerText('body')).includes('Privat'));
    assert.equal(await c.locator('[data-retry]').count(), 0);
    assert.ok(await c.evaluate(() => localStorage['meine-bibliothek-v02'].includes('Fremdes Buch')));
    await c.evaluate(() => {
      delete localStorage.out;
      localStorage.second = 'yes';
    });
    await c.reload();
    await c.waitForSelector('.book-card');
    assert.match(await c.innerText('body'), /Zweites Konto/);
    assert.equal(await c.locator('[data-retry]').count(), 0);
    console.log('Offline draft persistence and sign-out OK');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
server.listen(0, '127.0.0.1', () =>
  run()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => server.close()),
);
