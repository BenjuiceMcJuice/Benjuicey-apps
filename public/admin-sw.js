// Service worker for the installed fault console (/admin). It only handles
// push alerts — nothing is cached, so the console always loads fresh.
// The payload is built in worker/src/push.ts.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('push', event => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { /* fall through to the defaults */ }
  // Always show something: iOS cancels the subscription of an app that
  // receives a push and stays silent.
  event.waitUntil(self.registration.showNotification(data.title || 'Tech Support', {
    body: data.body || 'New feedback has arrived.',
    icon: 'icons/icon-192.png',
    tag: data.ref || 'tech-support',
    data: { ref: data.ref || null },
  }))
})

// Tapping an alert opens its ticket: in the console if it's already open,
// otherwise in a new window.
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const { ref } = event.notification.data || {}
  const consoleUrl = self.registration.scope
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const open = windows.find(w => w.url.startsWith(consoleUrl))
    if (open) {
      if (ref) open.postMessage({ type: 'open-ticket', ref })
      await open.focus()
      return
    }
    await self.clients.openWindow(ref ? `${consoleUrl}?ref=${encodeURIComponent(ref)}` : consoleUrl)
  })())
})
