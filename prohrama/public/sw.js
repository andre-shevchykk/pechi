/* Робота без інтернету. Спершу беремо свіже з мережі, а коли її нема (або довше 4 с), то збережене.
   Дані (/api) сюди не потрапляють: останню копію тримає app.js. */
const C = 'nb1', WAIT = 4000;
const CORE = ['/', '/app.js', '/texts.js', '/pics.js', '/style.css', '/icon.png', '/apple-touch-icon.png',
 '/grubka/', '/grubka/grubka.css', '/grubka/three.min.js', '/grubka/model.js', '/grubka/grubka.js', '/grubka/pwa.js', '/grubka/app.webmanifest', '/grubka/icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
 const u = new URL(e.request.url);
 if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname === '/setup') return;
 const pic = /^\/(img|foto)\//.test(u.pathname);
 e.respondWith((async () => {
  const c = await caches.open(C), old = await c.match(e.request, { ignoreSearch: true });
  if (pic && old) return old;
  const net = fetch(e.request).then(r => { if (r.ok && !r.redirected) e.waitUntil(c.put(u.pathname, r.clone())); return r; });
  if (!old) return net;
  net.catch(() => {});
  return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(r, WAIT, old))]);
 })());
});
