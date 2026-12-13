export function completedIn(book, year) {
  return book.status === 'finished' && !!book.finished_at?.startsWith(String(year) + '-');
}
export function statusPatch(book, status, today) {
  const patch = { status };
  if (status === 'reading' && !book.started_at) patch.started_at = today;
  if (status === 'finished') {
    patch.finished_at = book.finished_at || today;
    patch.current_page = book.pages || book.current_page;
  }
  return patch;
}
export function stars(rating) {
  const n = Math.max(0, Math.min(5, Number(rating) || 0));
  return '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));
}

export function normalizeBook(b) {
  return {
    rating: null,
    pages: null,
    current_page: 0,
    published_year: null,
    started_at: null,
    finished_at: null,
    format: 'ebook',
    language: 'Deutsch',
    genres: [],
    notes: '',
    description: '',
    description_source: '',
    description_source_url: '',
    status: 'unread',
    created_at: new Date().toISOString(),
    ...b,
    genres: Array.isArray(b.genres) ? b.genres : [],
  };
}
