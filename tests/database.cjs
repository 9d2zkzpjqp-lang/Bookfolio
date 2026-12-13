// In-memory PostgreSQL only. No Supabase connection or credentials.
const { PGlite } = require('@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const assert = require('node:assert/strict');
async function run() {
  const db = new PGlite();
  const [a, b, id] = [randomUUID(), randomUUID(), randomUUID()];
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated;
 CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY);
 INSERT INTO auth.users VALUES ('${a}'), ('${b}');
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT current_setting('bookfolio.uid')::uuid$$;
 GRANT USAGE ON SCHEMA auth TO authenticated;`);
    for (const file of ['schema.sql', 'quotes-migration.sql', 'metadata-migration.sql'])
      await db.exec(readFileSync(file, 'utf8'));
    const login = (owner) => db.exec(`SET ROLE authenticated; SET bookfolio.uid='${owner}'`);
    const list = async (table) => (await db.query('SELECT * FROM ' + table)).rows;
    const addQuote = (owner) =>
      db.exec(
        `INSERT INTO book_quotes(user_id,book_id,body,fingerprint) VALUES ('${owner}','${id}','Zitat','fp')`,
      );
    await login(a);
    await db.exec(`INSERT INTO books(id,user_id,title) VALUES ('${id}','${a}','Test')`);
    await addQuote(a);
    await assert.rejects(addQuote(a), /duplicate key/);
    await assert.rejects(db.exec('UPDATE books SET rating=6'), /check constraint/);
    await assert.rejects(db.exec(`UPDATE books SET user_id='${b}'`), /row-level security/);
    await login(b);
    assert.equal((await list('books')).length, 0);
    assert.equal((await list('book_quotes')).length, 0);
    await assert.rejects(addQuote(b), /row-level security/);
    await db.exec("UPDATE books SET title='Andere'; DELETE FROM books");
    await login(a);
    assert.equal((await list('books'))[0].title, 'Test');
    assert.equal((await list('book_quotes')).length, 1);
    await db.exec('DELETE FROM books');
    await db.exec('RESET ROLE');
    assert.equal((await list('book_quotes')).length, 0);
    await db.exec('SET ROLE anon');
    for (const table of ['books', 'book_quotes']) await assert.rejects(list(table), /permission denied/);
    console.log('PostgreSQL: owner isolation, anonymous access, constraints and cascade OK');
  } finally {
    await db.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
