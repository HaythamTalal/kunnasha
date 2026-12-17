/* كنّاشة — العامل الخدمي: يحفظ نسخة من المنصة على الجهاز لتفتح فوراً ولو دون إنترنت */
const CACHE = 'kunnasha-v1.2.1';
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png', 'icons/logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('kunnasha-') && k !== CACHE && k !== 'kunnasha-fonts' && k !== 'kunnasha-cfg').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // طلبات الخادم تمر مباشرة
  const url = new URL(req.url);

  // الخطوط: من الجهاز أولاً
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') {
    e.respondWith(caches.open('kunnasha-fonts').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // ملفات المنصة: تُعرض فوراً من الجهاز، وتُحدَّث في الخلفية للمرة القادمة
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

/* ── إشعارات الجوال: تصل من أبل، فنجلب نصها من خادمك ونعرضها ── */
async function cfgGet() { try { const r = await (await caches.open('kunnasha-cfg')).match('cfg'); return r ? await r.json() : {}; } catch (e) { return {}; } }
async function cfgSet(o) { try { await (await caches.open('kunnasha-cfg')).put('cfg', new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } })); } catch (e) {} }

async function onPush(e) {
  let items = [];
  try { if (e.data) { const j = e.data.json(); if (j && j.title) items = [j]; } } catch (x) {}
  if (!items.length) {
    try {
      const cfg = await cfgGet();
      if (cfg.server && cfg.token) {
        const r = await fetch(cfg.server, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'pushPending', token: cfg.token, since: cfg.last || '' }) });
        const j = await r.json();
        if (j.ok) {
          items = j.data.items || [];
          if (items.length) { cfg.last = items[items.length - 1].at; await cfgSet(cfg); }
          else if (j.data.last) items = [j.data.last];
        }
      }
    } catch (x) {}
  }
  if (!items.length) items = [{ title: 'كنّاشة', body: 'لديك تذكير جديد، افتح كنّاشة للتفاصيل' }];
  await Promise.all(items.map(it => self.registration.showNotification(it.title || 'كنّاشة', {
    body: it.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'ar', dir: 'rtl',
    tag: it.id || undefined, data: { url: it.url || './#home' }
  })));
}
self.addEventListener('push', e => e.waitUntil(onPush(e)));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './#home';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
