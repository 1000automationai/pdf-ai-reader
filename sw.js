// Keeps the app working offline and loading fast. Bump APP after editing index.html.
// The reader (PDF.js) is saved on the device the first time the app opens with internet,
// in its own store that survives app updates, so PDFs open with no internet at all.
const APP = 'pdfai-v12';
const LIBS = 'pdfai-libs-6.2.108';
const SHELL = ['./', './index.html', './privacy.html', './manifest.json', './icon-192.png', './icon-512.png'];
const PJ = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/';
const LIB_FILES = [
  'build/pdf.min.mjs', 'build/pdf.worker.min.mjs',
  'wasm/openjpeg.wasm', 'wasm/jbig2.wasm', 'wasm/qcms_bg.wasm', 'iccs/CGATS001Compat-v2-micro.icc',
  ...['FoxitDingbats.pfb', 'FoxitFixed.pfb', 'FoxitFixedBold.pfb', 'FoxitFixedBoldItalic.pfb', 'FoxitFixedItalic.pfb',
    'FoxitSerif.pfb', 'FoxitSerifBold.pfb', 'FoxitSerifBoldItalic.pfb', 'FoxitSerifItalic.pfb', 'FoxitSymbol.pfb',
    'LiberationSans-Bold.ttf', 'LiberationSans-BoldItalic.ttf', 'LiberationSans-Italic.ttf', 'LiberationSans-Regular.ttf'].map(f => 'standard_fonts/' + f)
].map(f => PJ + f);
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&display=swap';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const app = await caches.open(APP);
    await app.addAll(SHELL);
    const libs = await caches.open(LIBS);
    // Library files: fetch the ones not saved yet. A failure here must not stop the app from installing.
    await Promise.allSettled([...LIB_FILES, FONT_CSS].map(async u => {
      if (await libs.match(u)) return;
      const res = await fetch(u, u === FONT_CSS ? { mode: 'no-cors' } : {});
      if (res.ok || res.type === 'opaque') await libs.put(u, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== APP && k !== LIBS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Wait for the internet at most `ms`, so a weak connection doesn't leave the app hanging.
const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, err => { clearTimeout(t); rej(err); }); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // PDF.js and fonts from the CDN: saved copy first, otherwise download and save it.
  if (url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(LIBS).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  // The app itself: try the internet first (to get updates), fall back to the saved copy.
  if (url.origin === location.origin) {
    const saved = () => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'));
    e.respondWith(withTimeout(fetch(req, { cache: 'no-cache' }), req.mode === 'navigate' ? 4000 : 8000).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(APP).then(c => c.put(req, copy)); }
      return res;
    }).catch(saved));
  }
  // Everything else (AI services, PDF links) goes straight to the internet.
});
