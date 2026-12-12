// Trabajador sin conexión: guarda la app, los sonidos y el lector de PDF en la tablet.
// Al abrir con conexión, busca la versión nueva en segundo plano y la usa la próxima vez.
const V = 'guitarra-v7';
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "lib/pdf.min.js", "lib/pdf.worker.min.js", "snd/acustica/40.mp3", "snd/acustica/41.mp3", "snd/acustica/42.mp3", "snd/acustica/43.mp3", "snd/acustica/44.mp3", "snd/acustica/45.mp3", "snd/acustica/46.mp3", "snd/acustica/47.mp3", "snd/acustica/48.mp3", "snd/acustica/49.mp3", "snd/acustica/50.mp3", "snd/acustica/51.mp3", "snd/acustica/52.mp3", "snd/acustica/53.mp3", "snd/acustica/54.mp3", "snd/acustica/55.mp3", "snd/acustica/56.mp3", "snd/acustica/57.mp3", "snd/acustica/58.mp3", "snd/acustica/59.mp3", "snd/acustica/60.mp3", "snd/acustica/61.mp3", "snd/acustica/62.mp3", "snd/acustica/63.mp3", "snd/acustica/64.mp3", "snd/acustica/65.mp3", "snd/acustica/66.mp3", "snd/acustica/67.mp3", "snd/acustica/68.mp3", "snd/acustica/69.mp3", "snd/acustica/70.mp3", "snd/acustica/71.mp3", "snd/acustica/72.mp3", "snd/acustica/73.mp3", "snd/acustica/74.mp3", "snd/acustica/75.mp3", "snd/acustica/76.mp3", "snd/acustica/77.mp3", "snd/acustica/78.mp3", "snd/acustica/79.mp3", "snd/acustica/80.mp3", "snd/acustica/81.mp3", "snd/acustica/82.mp3", "snd/acustica/83.mp3", "snd/acustica/84.mp3", "snd/acustica/85.mp3", "snd/acustica/86.mp3", "snd/acustica/87.mp3", "snd/acustica/88.mp3", "snd/limpia/40.mp3", "snd/limpia/41.mp3", "snd/limpia/42.mp3", "snd/limpia/43.mp3", "snd/limpia/44.mp3", "snd/limpia/45.mp3", "snd/limpia/46.mp3", "snd/limpia/47.mp3", "snd/limpia/48.mp3", "snd/limpia/49.mp3", "snd/limpia/50.mp3", "snd/limpia/51.mp3", "snd/limpia/52.mp3", "snd/limpia/53.mp3", "snd/limpia/54.mp3", "snd/limpia/55.mp3", "snd/limpia/56.mp3", "snd/limpia/57.mp3", "snd/limpia/58.mp3", "snd/limpia/59.mp3", "snd/limpia/60.mp3", "snd/limpia/61.mp3", "snd/limpia/62.mp3", "snd/limpia/63.mp3", "snd/limpia/64.mp3", "snd/limpia/65.mp3", "snd/limpia/66.mp3", "snd/limpia/67.mp3", "snd/limpia/68.mp3", "snd/limpia/69.mp3", "snd/limpia/70.mp3", "snd/limpia/71.mp3", "snd/limpia/72.mp3", "snd/limpia/73.mp3", "snd/limpia/74.mp3", "snd/limpia/75.mp3", "snd/limpia/76.mp3", "snd/limpia/77.mp3", "snd/limpia/78.mp3", "snd/limpia/79.mp3", "snd/limpia/80.mp3", "snd/limpia/81.mp3", "snd/limpia/82.mp3", "snd/limpia/83.mp3", "snd/limpia/84.mp3", "snd/limpia/85.mp3", "snd/limpia/86.mp3", "snd/limpia/87.mp3", "snd/limpia/88.mp3"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    // la página principal: primero la versión nueva si hay conexión, la guardada si no
    if (e.request.mode === 'navigate' || u.pathname.endsWith('/index.html')) {
      try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
      catch (err) { return (await c.match(e.request, {ignoreSearch: true})) || (await c.match('./')) || new Response('Sin conexión', {status: 503}); }
    }
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Sin conexión', {status: 503});
  }));
});
