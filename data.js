export const format = 'meine-bibliothek-v06';
export const ownerKey = (name, owner) => (owner ? name + ':' + owner : name);
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export async function readAll(client, table, owner, ascending) {
  const rows = [],
    ids = new Set();
  let total;
  do {
    const { data, error, count } = await client
      .from(table)
      .select('*', { count: 'exact' })
      .eq('user_id', owner)
      .order('created_at', { ascending })
      .order('id')
      .range(rows.length, rows.length + 499);
    if (error) throw error;
    total ??= count;
    if (
      !Number.isSafeInteger(count) ||
      total !== count ||
      !Array.isArray(data) ||
      (!data.length && rows.length < total)
    )
      throw Error('Unvollständiger Abruf');
    for (const row of data) {
      if (row.user_id !== owner || !row.id || ids.has(row.id)) throw Error('Inkonsistente Daten');
      ids.add(row.id);
      rows.push(row);
    }
  } while (rows.length < total);
  if (rows.length !== total) throw Error('Anzahl stimmt nicht überein');
  return rows;
}
export async function loadLibrary(client, table, owner) {
  const [books, quotes] = await Promise.all([
    readAll(client, table, owner, false),
    readAll(client, 'book_quotes', owner, true),
  ]);
  const ids = new Set(books.map((b) => b.id));
  if (quotes.some((q) => !ids.has(q.book_id))) throw Error('Buch zum Zitat fehlt');
  return { books, quotes };
}
export function changes(base, next) {
  return Object.fromEntries(
    Object.entries(next).filter(
      ([k, v]) => !['user_id', 'id', 'created_at', 'updated_at'].includes(k) && !same(v, base[k]),
    ),
  );
}
export function mergeChanges(base, patch, remote) {
  if (!remote) throw Error('Buch wurde inzwischen gelöscht.');
  const conflict = Object.keys(patch).filter((k) => !same(base[k], remote[k]) && !same(patch[k], remote[k]));
  if (conflict.length) throw Error('Konflikt bei ' + conflict.join(', '));
  return { ...remote, ...patch };
}
export async function writeBook(client, table, owner, base, next, normalize) {
  const from = () => client.from(table);
  if (!base) {
    const { data, error } = await from()
      .insert({ ...next, user_id: owner })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  let current = base;
  const patch = changes(base, next);
  for (let i = 0; i < 2; i++) {
    if (!current.updated_at) throw Error('Serverversion fehlt');
    const update = changes(current, mergeChanges(base, patch, current));
    if (!Object.keys(update).length) return current;
    const { data, error } = await from()
      .update(update)
      .eq('id', base.id)
      .eq('user_id', owner)
      .eq('updated_at', current.updated_at)
      .select()
      .maybeSingle();
    if (error) throw error;
    if (data) return data;
    const result = await from().select('*').eq('id', base.id).eq('user_id', owner).maybeSingle();
    if (result.error) throw result.error;
    current = result.data && normalize(result.data);
    mergeChanges(base, patch, current);
  }
  throw Error('Buch wurde erneut geändert');
}

// Pending edits are separate from the last confirmed snapshot, even after a reload.
export async function drafts(owner, action = 'getAll', record) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('bookfolio-edits', 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore('edits', { keyPath: 'key' }).createIndex('owner', 'owner');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('edits', action === 'getAll' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('edits');
      const request =
        action === 'getAll'
          ? store.index('owner').getAll(owner)
          : action === 'put'
            ? store.put({ ...record, owner })
            : store.delete(record.key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
