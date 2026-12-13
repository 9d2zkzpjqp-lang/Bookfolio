// Perlentaucher-Links sind keine API-Abfragen: bekannte Buchseiten sind
// redaktionell verifiziert; sonst wird nur ein Suchlink erzeugt.
const PERLENTAUCHER_PAGES = [
  ['percival everett', 'james', 'percival-everett/james.html'],
  ['colson whitehead', 'cool machine', 'colson-whitehead/cool-machine.html'],
  ['colson whitehead', 'harlem shuffle', 'colson-whitehead/harlem-shuffle.html'],
  ['colson whitehead', 'crook manifesto', 'colson-whitehead/die-regeln-des-spiels.html'],
  ['arnold zweig', 'de vriendt kehrt heim', 'arnold-zweig/de-vriendt-kehrt-heim.html'],
  ['jens bisky', 'die entscheidung', 'jens-bisky/die-entscheidung.html'],
  ['david graeber', 'anfange', 'david-graeber-david-wengrow/anfaenge.html'],
];
function reviewSearchKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
export function perlentaucherLinkForBook(book) {
  const author = reviewSearchKey(book.author),
    title = reviewSearchKey(book.title);
  const hit = PERLENTAUCHER_PAGES.find(
    ([a, t]) => author.includes(a) && (title === t || title.startsWith(t + ' ')),
  );
  if (hit) return { url: 'https://www.perlentaucher.de/buch/' + hit[2], direct: true };
  const query =
    'site:perlentaucher.de/buch/ ' + String(book.title || '').trim() + ' ' + String(book.author || '').trim();
  return { url: 'https://www.google.com/search?q=' + encodeURIComponent(query), direct: false };
}
