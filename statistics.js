import { completedIn } from './books.js?v=0.8.0-rc11-dev';
export function renderStatistics({ state, $, esc, coverImg, safeDate, MONTHS, GENRE_COLORS }) {
  const y = state.statsYear;
  $('#statsYear').textContent = y;
  const books = state.books.filter((b) => completedIn(b, y)),
    pages = books.reduce((s, b) => s + (Number(b.pages) || 0), 0),
    ratings = books.filter((b) => Number(b.rating) > 0).map((b) => Number(b.rating)),
    avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
    durations = books
      .map((b) => daysBetween(b.started_at, b.finished_at, safeDate))
      .filter((n) => Number.isFinite(n) && n >= 0),
    avgDays = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
  $('#statsKpis').innerHTML = [
    ['▥', books.length, 'Bücher'],
    ['▤', pages.toLocaleString('de-DE'), 'Seiten'],
    ['★', avg ? avg.toFixed(1).replace('.', ',') : '–', 'Ø Bewertung'],
    ['◷', avgDays || '–', 'Ø Tage pro Buch'],
  ]
    .map(
      ([i, v, l]) =>
        `<div class="kpi-card"><div class="kpi-icon">${i}</div><strong>${v}</strong><span>${l}</span></div>`,
    )
    .join('');
  const counts = Array(12).fill(0);
  books.forEach((b) => counts[safeDate(b.finished_at).getMonth()]++);
  const mx = Math.max(...counts, 1);
  $('#monthlyChart').innerHTML = counts
    .map(
      (v, i) =>
        `<div class="month-bar-wrap"><span class="month-value">${v || ''}</span><div class="month-bar" style="height:${Math.max(2, (v / mx) * 100)}%"></div><span class="month-label">${MONTHS[i]}</span></div>`,
    )
    .join('');
  const gc = Object.create(null);
  books.forEach((b) => (b.genres || []).forEach((g) => (gc[g] = (gc[g] || 0) + 1)));
  const genres = Object.entries(gc)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7),
    gt = genres.reduce((s, [, n]) => s + n, 0) || 1;
  let cur = 0;
  const stops = genres.map(([, n], i) => {
    const st = cur;
    cur += (n / gt) * 100;
    return `${GENRE_COLORS[i % GENRE_COLORS.length]} ${st}% ${cur}%`;
  });
  $('#genreDonut').style.background = stops.length
    ? `conic-gradient(${stops.join(',')})`
    : 'conic-gradient(#ddd 0 100%)';
  $('#genreTotal').textContent = books.length;
  $('#genreLegend').innerHTML = genres.length
    ? genres
        .map(
          ([g, n], i) =>
            `<div class="genre-item"><span class="genre-dot" style="--genre-color:${GENRE_COLORS[i % GENRE_COLORS.length]}"></span><span>${esc(g)}</span><span>${Math.round((n / gt) * 100)}%</span></div>`,
        )
        .join('')
    : '<p class="muted small">Noch keine Genre-Daten.</p>';
  const dist = [...new Set([5, 4, 3, 2, 1, ...ratings])]
      .sort((a, b) => b - a)
      .map((r) => [r, ratings.filter((v) => v === r).length]),
    dm = Math.max(...dist.map(([, n]) => n), 1);
  $('#ratingDistribution').innerHTML = dist
    .map(
      ([r, n]) =>
        `<div class="rating-row"><span>${r.toLocaleString('de-DE')} ★</span><div class="rating-track"><div class="rating-fill" style="width:${(n / dm) * 100}%"></div></div><span>${n}</span></div>`,
    )
    .join('');
  const fav = [...books]
    .filter((b) => b.rating)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 6);
  $('#favouriteBooks').innerHTML = fav.length
    ? fav
        .map(
          (b) =>
            `<button class="favourite-cover" data-book-id="${b.id}">${coverImg(b)}<p>${esc(b.title)}</p></button>`,
        )
        .join('')
    : '<p class="muted small">Noch keine bewerteten Bücher in diesem Jahr.</p>';
  const longest = books.filter((b) => b.pages).sort((a, b) => (b.pages || 0) - (a.pages || 0))[0],
    shortest = [...books].filter((b) => b.pages).sort((a, b) => (a.pages || 0) - (b.pages || 0))[0],
    topAuthor = topFrequency(books.map((b) => b.author).filter(Boolean));
  $('#insightsGrid').innerHTML = [
    ['Meistgelesener Autor', topAuthor || '–'],
    ['Längstes Buch', longest ? `${longest.title} · ${longest.pages} S.` : '–'],
    ['Kürzestes Buch', shortest ? `${shortest.title} · ${shortest.pages} S.` : '–'],
  ]
    .map(([l, v]) => `<div class="insight"><span>${l}</span><strong>${esc(v)}</strong></div>`)
    .join('');
}
function daysBetween(a, b, safeDate) {
  if (!a || !b) return NaN;
  return Math.round((safeDate(b) - safeDate(a)) / 86400000) + 1;
}
function topFrequency(a) {
  const c = Object.create(null);
  a.forEach((x) => (c[x] = (c[x] || 0) + 1));
  return Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0];
}
