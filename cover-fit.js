// Display preferences stay on this device. Never persist cover URLs (which can contain tokens).
const choices = new Map();
const detected = new Map();

export async function coverKey(owner, id, url) {
  const bytes = new TextEncoder().encode(JSON.stringify([owner, id, url]));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return 'bookfolio-fit-' + Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function coverMode(key) {
  if (choices.has(key)) return choices.get(key);
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'fill' || saved === 'original') return saved;
  } catch {}
  return 'auto';
}

export function saveCoverMode(key, mode) {
  choices.set(key, mode);
  try {
    if (mode === 'auto') localStorage.removeItem(key);
    else localStorage.setItem(key, mode);
    return true;
  } catch {
    return false;
  }
}

// Only change the final size component of the same Apple artwork.
export function portraitURL(src) {
  const url = new URL(src);
  if (
    url.protocol !== 'https:' ||
    !url.hostname.endsWith('.mzstatic.com') ||
    !url.pathname.startsWith('/image/thumb/') ||
    url.username ||
    url.password
  )
    return null;
  const path = url.pathname.replace(/\/\d+x\d+[a-z0-9-]*\.(jpg|jpeg|png|webp)$/i, '/600x600bb.$1');
  if (path === url.pathname) return null;
  url.pathname = path;
  return url.href;
}

async function probe(url, cors = false) {
  const img = new Image();
  if (cors) img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.src = url;
  await img.decode();
  return img;
}

// A 2:3 frame discards one sixth on each side of a square.
// Require clear margins and matching vertical edges, not just similar corner colours.
export function hasMargins(pixels, size) {
  const strip = Math.ceil(size / 6);
  const transparent = pixels[3] === 0;
  function background(i) {
    if (transparent) return pixels[i + 3] === 0;
    return (
      pixels[i + 3] === 255 &&
      Math.abs(pixels[i] - pixels[0]) <= 10 &&
      Math.abs(pixels[i + 1] - pixels[1]) <= 10 &&
      Math.abs(pixels[i + 2] - pixels[2]) <= 10
    );
  }
  let edges = 0;
  for (let y = 0; y < size; y++) {
    const row = y * size;
    for (let x = 0; x < strip; x++) {
      if (!background((row + x) * 4) || !background((row + size - 1 - x) * 4)) return false;
    }
    if (!transparent) {
      let left = strip,
        right = strip;
      while (left < size / 4 && background((row + left) * 4)) left++;
      while (right < size / 4 && background((row + size - 1 - right) * 4)) right++;
      if (left < size / 4 && right < size / 4 && Math.abs(left - right) <= size * 0.02) edges++;
    }
  }
  return transparent || edges >= size * 0.9;
}

async function detect(img, src) {
  const apple = portraitURL(src);
  if (apple) {
    try {
      const candidate = await probe(apple);
      const ratio = candidate.naturalWidth / candidate.naturalHeight;
      if (ratio >= 0.45 && ratio <= 0.82) return apple;
    } catch {
      /* Continue with the stored artwork. */
    }
  }
  const url = new URL(src);
  if (url.protocol === 'https:' && url.origin !== location.origin) img = await probe(src, true);
  const size = img.naturalWidth;
  if (!size || size !== img.naturalHeight || size > 2048) return false;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  context.drawImage(img, 0, 0);
  return hasMargins(context.getImageData(0, 0, size, size).data, size);
}

export async function fitCover(img, owner) {
  const src = img.currentSrc;
  if (!src || img.dataset.originalSrc || !img.dataset.fallback) return;
  const key = await coverKey(owner, img.dataset.fitBook, src);
  if (!img.isConnected || img.currentSrc !== src) return;
  const mode = coverMode(key);
  if (mode === 'original') return;
  if (mode === 'fill') {
    img.classList.add('cover-filled');
    return;
  }
  if (img.naturalWidth !== img.naturalHeight || !img.naturalWidth) return;
  if (!detected.has(src)) {
    if (detected.size >= 50) detected.delete(detected.keys().next().value);
    detected.set(
      src,
      detect(img, src).catch(() => false),
    );
  }
  const result = await detected.get(src);
  if (!img.isConnected || img.currentSrc !== src || !result) return;
  if (typeof result === 'string') {
    img.dataset.originalSrc = src;
    img.src = result;
  } else img.classList.add('cover-filled');
}
