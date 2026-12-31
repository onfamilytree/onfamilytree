// Notifikasi OnFamilyTree. Isinya datang terenkripsi dari server.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification('OnFamilyTree', { body: d.isi || '', icon: '/ikon-192.png', badge: '/ikon-lencana.png', tag: d.tanda, data: d.tuju || '' })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const t = e.notification.data, u = new URL(!t || t === 'beranda' ? '/' : t === 'orang' ? '/?hal=pohon' : '/?hal=' + encodeURIComponent(t), self.location.origin).href; e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (c) => { const w = c.find((x) => 'focus' in x); if (w) { await w.focus(); return w.navigate(u); } return self.clients.openWindow(u); })); });
